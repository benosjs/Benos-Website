import type { JSX } from '@benosjs/dom'
import { PixelBadge } from './vendor/components/pixel-badge'
import { PixelButton } from './vendor/components/pixel-button'
import { PixelCard, PixelCardFooter, PixelCardText, PixelCardTitle } from './vendor/components/pixel-card'
import { PixelCheckbox } from './vendor/components/pixel-checkbox'
import { PixelDialog } from './vendor/components/pixel-dialog'
import { PixelField, PixelInput } from './vendor/components/pixel-input'
import { PixelProgress } from './vendor/components/pixel-progress'
import { PixelRadio } from './vendor/components/pixel-radio'
import { PixelSelect } from './vendor/components/pixel-select'
import { PixelTabs } from './vendor/components/pixel-tabs'
import { PixelTextarea } from './vendor/components/pixel-textarea'
import { PixelToggle } from './vendor/components/pixel-toggle'
import { PixelWall } from './vendor/components/pixel-wall'

/** A pixel component that ships as a real Benos component, with a live demo and the code for it. */
export interface CoreEntry {
  name: string
  title: string
  group: string
  summary: string
  demo: () => JSX.Element
  code: string
}

export const CORE: CoreEntry[] = [
  {
    name: 'pixel-button',
    title: 'Button',
    group: 'actions',
    summary: 'A chunky button that presses into its own hard shadow.',
    demo: () => (
      <>
        <PixelButton variant="primary">Save game</PixelButton>
        <PixelButton>Load game</PixelButton>
        <PixelButton variant="ghost">Cancel</PixelButton>
      </>
    ),
    code: `import { PixelButton } from '@/components/ui/pixel-button'

<PixelButton variant="primary">Save game</PixelButton>
<PixelButton>Load game</PixelButton>
<PixelButton variant="ghost" size="small">Cancel</PixelButton>`,
  },
  {
    name: 'pixel-card',
    title: 'Card',
    group: 'layout',
    summary: 'A bordered panel with an optional title, text and footer.',
    demo: () => (
      <PixelCard accent>
        <PixelCardTitle>New high score</PixelCardTitle>
        <PixelCardText>You beat your best by 1,200 points.</PixelCardText>
        <PixelCardFooter>
          <PixelButton variant="primary">Play again</PixelButton>
        </PixelCardFooter>
      </PixelCard>
    ),
    code: `import { PixelButton } from '@/components/ui/pixel-button'
import { PixelCard, PixelCardFooter, PixelCardText, PixelCardTitle } from '@/components/ui/pixel-card'

<PixelCard accent>
  <PixelCardTitle>New high score</PixelCardTitle>
  <PixelCardText>You beat your best by 1,200 points.</PixelCardText>
  <PixelCardFooter>
    <PixelButton variant="primary">Play again</PixelButton>
  </PixelCardFooter>
</PixelCard>`,
  },
  {
    name: 'pixel-input',
    title: 'Input',
    group: 'forms',
    summary: 'A text field with a label and a hint or an error.',
    demo: () => (
      <PixelField label="Player name" hint="Three letters, like the arcade.">
        <PixelInput placeholder="AAA" />
      </PixelField>
    ),
    code: `import { PixelField, PixelInput } from '@/components/ui/pixel-input'

<PixelField label="Player name" hint="Three letters, like the arcade.">
  <PixelInput placeholder="AAA" />
</PixelField>

<PixelField label="Email" error="That is not an email address.">
  <PixelInput type="email" invalid />
</PixelField>`,
  },
  {
    name: 'pixel-textarea',
    title: 'Textarea',
    group: 'forms',
    summary: 'A multi-line text field that matches the pixel input.',
    demo: () => (
      <PixelField label="Bug report">
        <PixelTextarea placeholder="What happened?" />
      </PixelField>
    ),
    code: `import { PixelField } from '@/components/ui/pixel-input'
import { PixelTextarea } from '@/components/ui/pixel-textarea'

<PixelField label="Bug report" hint="Steps to reproduce help a lot.">
  <PixelTextarea placeholder="What happened?" />
</PixelField>`,
  },
  {
    name: 'pixel-select',
    title: 'Select',
    group: 'forms',
    summary: 'A dropdown with a stepped pixel arrow that keeps the browser menu.',
    demo: () => (
      <PixelField label="Difficulty">
        <PixelSelect>
          <option>Easy</option>
          <option selected>Normal</option>
          <option>Hard</option>
        </PixelSelect>
      </PixelField>
    ),
    code: `import { PixelField } from '@/components/ui/pixel-input'
import { PixelSelect } from '@/components/ui/pixel-select'

<PixelField label="Difficulty">
  <PixelSelect>
    <option>Easy</option>
    <option selected>Normal</option>
    <option>Hard</option>
  </PixelSelect>
</PixelField>`,
  },
  {
    name: 'pixel-checkbox',
    title: 'Checkbox',
    group: 'forms',
    summary: 'A square checkbox with a pixel tick.',
    demo: () => (
      <>
        <PixelCheckbox checked>Music</PixelCheckbox>
        <PixelCheckbox>Sound effects</PixelCheckbox>
      </>
    ),
    code: `import { PixelCheckbox } from '@/components/ui/pixel-checkbox'

<PixelCheckbox checked>Music</PixelCheckbox>
<PixelCheckbox>Sound effects</PixelCheckbox>`,
  },
  {
    name: 'pixel-radio',
    title: 'Radio',
    group: 'forms',
    summary: 'A square radio button for picking one option from a group.',
    demo: () => (
      <>
        <PixelRadio name="pixel-demo-class" checked>
          Warrior
        </PixelRadio>
        <PixelRadio name="pixel-demo-class">Mage</PixelRadio>
        <PixelRadio name="pixel-demo-class">Rogue</PixelRadio>
      </>
    ),
    code: `import { PixelRadio } from '@/components/ui/pixel-radio'

<PixelRadio name="class" checked>Warrior</PixelRadio>
<PixelRadio name="class">Mage</PixelRadio>
<PixelRadio name="class">Rogue</PixelRadio>`,
  },
  {
    name: 'pixel-toggle',
    title: 'Toggle',
    group: 'forms',
    summary: 'An on-off switch with a sliding block.',
    demo: () => (
      <>
        <PixelToggle checked>Screen shake</PixelToggle>
        <PixelToggle>Hard mode</PixelToggle>
      </>
    ),
    code: `import { PixelToggle } from '@/components/ui/pixel-toggle'

<PixelToggle checked>Screen shake</PixelToggle>
<PixelToggle>Hard mode</PixelToggle>`,
  },
  {
    name: 'pixel-progress',
    title: 'Progress bar',
    group: 'feedback',
    summary: 'A bar that fills in blocks, like a health bar.',
    demo: () => (
      <>
        <PixelProgress value={60} />
        <PixelProgress value={85} variant="success" size="small" />
      </>
    ),
    code: `import { PixelProgress } from '@/components/ui/pixel-progress'

<PixelProgress value={60} />
<PixelProgress value={85} variant="success" size="small" />`,
  },
  {
    name: 'pixel-badge',
    title: 'Badge',
    group: 'feedback',
    summary: 'A small bordered label for statuses, counts and tags.',
    demo: () => (
      <>
        <PixelBadge>Lv 12</PixelBadge>
        <PixelBadge variant="accent">New</PixelBadge>
        <PixelBadge variant="success">Online</PixelBadge>
        <PixelBadge variant="danger">Boss</PixelBadge>
      </>
    ),
    code: `import { PixelBadge } from '@/components/ui/pixel-badge'

<PixelBadge>Lv 12</PixelBadge>
<PixelBadge variant="accent">New</PixelBadge>
<PixelBadge variant="success">Online</PixelBadge>
<PixelBadge variant="danger">Boss</PixelBadge>`,
  },
  {
    name: 'pixel-tabs',
    title: 'Tabs',
    group: 'layout',
    summary: 'Accessible tabs with the open tab joined to its panel.',
    demo: () => (
      <PixelTabs
        label="Character"
        items={[
          { value: 'stats', label: 'Stats', content: 'Strength 12, speed 9, luck 3.' },
          { value: 'items', label: 'Items', content: 'A rusty sword and two potions.' },
          { value: 'quests', label: 'Quests', content: 'Find the missing semicolon.' },
        ]}
      />
    ),
    code: `import { PixelTabs } from '@/components/ui/pixel-tabs'

<PixelTabs
  label="Character"
  items={[
    { value: 'stats', label: 'Stats', content: 'Strength 12, speed 9, luck 3.' },
    { value: 'items', label: 'Items', content: 'A rusty sword and two potions.' },
    { value: 'quests', label: 'Quests', content: 'Find the missing semicolon.' },
  ]}
/>`,
  },
  {
    name: 'pixel-dialog',
    title: 'Dialog',
    group: 'feedback',
    summary: 'An accessible modal with a hard shadow. Escape closes it.',
    demo: () => (
      <PixelDialog
        title="Quit without saving?"
        description="You will lose progress since the last checkpoint."
        trigger="Quit game"
        closeLabel="Keep playing"
      >
        Your last save was three minutes ago.
      </PixelDialog>
    ),
    code: `import { PixelDialog } from '@/components/ui/pixel-dialog'

<PixelDialog
  title="Quit without saving?"
  description="You will lose progress since the last checkpoint."
  trigger="Quit game"
  closeLabel="Keep playing"
>
  Your last save was three minutes ago.
</PixelDialog>`,
  },
  {
    name: 'pixel-wall',
    title: 'Pixel wall',
    group: 'sections',
    summary: 'A section background of even pixels that light up under the pointer.',
    demo: () => (
      <PixelWall dark reaction="both" cellSize={20} class="px-wall-demo">
        <p>Move the pointer here</p>
      </PixelWall>
    ),
    code: `import { PixelButton } from '@/components/ui/pixel-button'
import { PixelWall } from '@/components/ui/pixel-wall'

<PixelWall dark reaction="both" cellSize={24}>
  <h1>Ship it in pixels</h1>
  <PixelButton variant="primary">Get started</PixelButton>
</PixelWall>`,
  },
]
