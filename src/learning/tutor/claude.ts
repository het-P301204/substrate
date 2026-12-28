/** Claude through the official package, straight from this browser. This file is loaded only when somebody chooses it. */
import Anthropic from '@anthropic-ai/sdk'
import { DEFAULT_MODEL } from './settings'
import { TutorProblem, type AskOptions, type TutorAnswer, type TutorProvider } from './types'

/** Every kind of error as a sentence that says what to do. */
export function explain(e: unknown): TutorProblem {
  if (e instanceof TutorProblem) return e
  const say = (kind: TutorProblem['kind'], text: string) => new TutorProblem(kind, text), detail = e instanceof Anthropic.APIError && e.apiMessage ? ` The service says: “${e.apiMessage.slice(0, 300)}”` : ''
  if (e instanceof Anthropic.APIConnectionTimeoutError) return say('network', 'Anthropic did not answer in time. Try again in a moment.')
  if (e instanceof Anthropic.APIConnectionError) return say('network', 'Anthropic cannot be reached. Check your connection, or whether something in the browser blocks api.anthropic.com.')
  if (e instanceof Anthropic.AuthenticationError) return say('key', 'Anthropic does not accept this key. Check that it was copied whole, and that it has not been switched off.')
  if (e instanceof Anthropic.PaymentRequiredError || (e instanceof Anthropic.APIError && e.type === 'billing_error')) return say('credit', `The account behind this key cannot be billed at the moment.${detail}`)
  if (e instanceof Anthropic.PermissionDeniedError) return say('access', `This key may not do that.${detail}`)
  if (e instanceof Anthropic.NotFoundError) return say('model', 'This model is not available to your key. Choose another one in the settings.')
  if (e instanceof Anthropic.ContentTooLargeError) return say('size', 'The conversation has become too long. Begin a new one.')
  if (e instanceof Anthropic.RateLimitError) return say('limit', 'Your account has reached its limit for now. Wait a minute, and try again.')
  if (e instanceof Anthropic.OverloadedError || (e instanceof Anthropic.APIError && e.type === 'overloaded_error')) return say('busy', 'Claude is very busy at the moment. Try again in a minute.')
  if (e instanceof Anthropic.InternalServerError) return say('busy', 'Something went wrong at Anthropic. Try again in a moment.')
  if (e instanceof Anthropic.BadRequestError) return say('request', `The request was not accepted.${detail}`)
  return say('other', `Claude could not answer.${detail}`)
}

type Able = { adaptive: boolean; effort: boolean }
/** What each model accepts, as the list of models said it. Until then only the usual one is known. */
const able = new Map<string, Able>([[DEFAULT_MODEL, { adaptive: true, effort: true }]])

export function claudeProvider(key: string, fetcher?: typeof fetch): TutorProvider {
  // The key belongs to the learner, sits only in this browser and goes only to Anthropic. That is what the option asks to be sure of.
  const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 1, ...(fetcher ? { fetch: fetcher } : {}) })
  return {
    id: 'claude', name: 'Claude', needsKey: true,
    async models(signal) {
      try {
        const out = []
        for await (const m of client.models.list({ limit: 100 }, { signal })) { if (m.lifecycle === 'retired') continue; able.set(m.id, { adaptive: !!m.capabilities?.thinking.types.adaptive.supported, effort: !!m.capabilities?.effort.supported }); out.push({ id: m.id, name: m.display_name }) }
        return out
      } catch (e) { throw explain(e) }
    },
    async ask({ system, messages, model, effort, signal, onText }: AskOptions): Promise<TutorAnswer> {
      const can = able.get(model)
      let text = ''
      try {
        const stream = client.beta.messages.stream({
          model, max_tokens: 16000, system, messages,
          // The lesson and the conversation so far are read again with each message. Keeping them ready costs less.
          cache_control: { type: 'ephemeral' },
          ...(can?.adaptive ? { thinking: { type: 'adaptive' as const } } : {}), ...(can?.effort ? { output_config: { effort } } : {}),
          // When a safety check declines a harmless question, another model may answer it. The answer then names that model.
          betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
        }, { signal })
        stream.on('text', (d) => { text += d; onText(text) })
        const m = await stream.finalMessage()
        // What was written before a refusal is not an answer.
        if (m.stop_reason === 'refusal') return { text: '', model: m.model, stopped: 'refusal' }
        if (!text.trim()) throw new TutorProblem('empty', 'Claude sent an empty answer. Try to put the question differently.')
        return { text, model: m.model, ...(m.stop_reason === 'max_tokens' || m.stop_reason === 'model_context_window_exceeded' ? { stopped: 'length' as const } : {}) }
      } catch (e) { if (signal.aborted || e instanceof Anthropic.APIUserAbortError) return { text, model, stopped: 'aborted' }; throw explain(e) }
    },
  }
}
