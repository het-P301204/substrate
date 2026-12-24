import type { ComponentProps } from 'react'
import { Link } from 'react-router'

/** Internal link. Page changes run as a view transition. */
export const Go = (props: ComponentProps<typeof Link>) => <Link viewTransition {...props} />
