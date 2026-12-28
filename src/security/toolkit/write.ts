import type { Reference } from '@/content/types'
import type { SecurityToolPage } from '../types'
import { securityTools } from './catalogue'

/** Everything about one tool that the catalogue does not say. */
export type ToolText = Omit<SecurityToolPage, 'id' | 'name' | 'category' | 'purpose' | 'licence' | 'topic'>
export const tool = (id: string, text: ToolText): SecurityToolPage => ({ ...securityTools.find((t) => t.id === id)!, ...text })
/** A page of the makers that only this library cites. Each was opened on 26 December 2026. */
export const page = (title: string, publisher: string, url: string, supports: string): Reference => ({ title, publisher, url, supports })
/** For everything that sends something to another machine. */
export const permitted = 'Only against your own machines, a practice application on your own computer, or a system whose owner has given you written permission with dates and addresses.'
/** For everything that only reads files. */
export const reading = 'Reading your own files needs no permission. Files of others are another matter: licences and copyright law may limit taking a program apart, and they differ between countries.'
