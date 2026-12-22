// shadcn/ui Tabs composition, with local styles and Radix keyboard handling.
import * as Primitive from '@radix-ui/react-tabs'
import type { ComponentProps } from 'react'
export const Tabs = Primitive.Root
export const TabsContent = Primitive.Content
export function TabsList(props: ComponentProps<typeof Primitive.List>) {
  return <Primitive.List className="tabs-list" {...props} />
}
export function TabsTrigger(props: ComponentProps<typeof Primitive.Trigger>) {
  return <Primitive.Trigger className="tabs-trigger" {...props} />
}
