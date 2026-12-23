import { INPUT_GROUPS } from '../lib/defaults.js'
import Card from './Card.jsx'
import InputField from './InputField.jsx'

export default function UseCaseCard({ useCase, onChange }) {
  return (
    <Card>
      <h2 className="text-lg font-bold">{useCase.name}</h2>
      {useCase.description ? (
        <p className="mt-1 text-sm text-slate-400">{useCase.description}</p>
      ) : (
        // A blank line keeps the cards lined up when they sit side by side
        <p aria-hidden="true" className="mt-1 hidden text-sm xl:block">&nbsp;</p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-3 xl:grid-cols-1">
        {INPUT_GROUPS.map((group) => (
          <fieldset key={group.title} className="min-w-0">
            <legend className="flex w-full items-center gap-2 border-b border-line pb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
              <span className="size-2 rounded-full" style={{ backgroundColor: group.color }} />
              {group.title}
            </legend>
            <div className="mt-4 space-y-4">
              {group.fields.map((field) => (
                <InputField
                  key={field.key}
                  field={field}
                  color={group.color}
                  value={useCase[field.key]}
                  onChange={(value) => onChange(field.key, value)}
                />
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </Card>
  )
}
