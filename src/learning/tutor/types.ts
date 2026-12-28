/** The tutor talks to one of several providers. The rest of the app does not know which. */
export type ProviderId = 'lessons' | 'claude' | 'local'
export interface TutorModel { id: string; name: string }
export interface ChatMessage { role: 'user' | 'assistant'; content: string }
export type Effort = 'low' | 'medium' | 'high'
export interface AskOptions { system: string; messages: ChatMessage[]; model: string; effort: Effort; signal: AbortSignal; /** The whole text so far, each time some arrives. */ onText: (text: string) => void }
export interface TutorAnswer { text: string; /** The model that really wrote it. */ model: string; stopped?: 'refusal' | 'length' | 'aborted' }
export interface TutorProvider { id: ProviderId; name: string; needsKey: boolean; models: (signal?: AbortSignal) => Promise<TutorModel[]>; ask: (o: AskOptions) => Promise<TutorAnswer> }

export type ProblemKind = 'key' | 'credit' | 'access' | 'model' | 'busy' | 'limit' | 'network' | 'size' | 'request' | 'empty' | 'other'
/** Something went wrong, said in a sentence for the learner. */
export class TutorProblem extends Error { kind: ProblemKind; constructor(kind: ProblemKind, message: string) { super(message); this.name = 'TutorProblem'; this.kind = kind } }
export const problemOf = (e: unknown): TutorProblem => (e instanceof TutorProblem ? e : new TutorProblem('other', 'Something unexpected went wrong while the answer was fetched.'))
