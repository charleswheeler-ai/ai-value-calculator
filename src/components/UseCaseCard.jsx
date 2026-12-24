import { INPUT_GROUPS } from '../lib/defaults.js'
import { getDetails, getHints } from '../lib/useCases.js'
import Card from './Card.jsx'
import InputField from './InputField.jsx'
import UseCaseTitle from './UseCaseTitle.jsx'

export default function UseCaseCard({ useCase, onChange, onRename, onDelete, canDelete }) {
  const { description } = getDetails(useCase)
  const hints = getHints(useCase)

  return (
    <Card>
      <UseCaseTitle
        name={useCase.name}
        onRename={onRename}
        onDelete={onDelete}
        canDelete={canDelete}
      />
      {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}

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
                  hint={hints[field.key]}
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
