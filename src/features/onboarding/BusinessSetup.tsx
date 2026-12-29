import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { businessCategories, validateBusinessDraft, type BusinessDraft } from './businessDraft'

export function BusinessSetup({ draft, onChange, onBack, onConfirm, reviewed }: {
  draft: BusinessDraft
  onChange: (draft: BusinessDraft) => void
  onBack: () => void
  onConfirm: () => void
  reviewed: boolean
}) {
  const [review, setReview] = useState(false)
  const [error, setError] = useState('')
  const update = (field: keyof BusinessDraft, value: string) => onChange({ ...draft, [field]: value })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const problem = validateBusinessDraft(draft)
    if (!problem) { setError(''); setReview(true) }
    else setError(problem)
  }

  return <>
    <div className="eyebrow">GETTING STARTED</div>
    <h1>Business setup</h1>
    <p className="intro">Prepare your business details for onboarding.</p>
    <div className="setup-panel">
      <div className="setup-progress"><span>Business details</span><span>{review ? 'Review' : 'Step 1'}</span></div>
      {review ? <>
        <h2>Review business details</h2>
        <dl className="review-list">
          {([
            ['Business name', draft.businessName], ['Category', draft.category],
            ['Country', draft.country], ['Currency', draft.currency],
            ['Time zone', draft.timeZone], ['Address', draft.address],
          ]).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className="preview-note">This draft is only held in this preview. No business account or trial has been created.</p>
        {reviewed && <p className="success-message" role="status">Business details confirmed for this preview.</p>}
        <div className="button-row">
          <button className="secondary-button" onClick={() => setReview(false)}>Edit details</button>
          <button className="primary-button" disabled={reviewed} onClick={onConfirm}>Confirm draft</button>
        </div>
      </> : <form onSubmit={submit}>
        <h2>Business details</h2>
        <div className="form-grid">
          <label>Business name<input required maxLength={120} value={draft.businessName} onChange={e => update('businessName', e.target.value)} placeholder="e.g. Lagos Beauty Studio" /></label>
          <label>Business category<select required value={draft.category} onChange={e => update('category', e.target.value)}>
            <option value="">Select a category</option>
            {businessCategories.map(category => <option key={category}>{category}</option>)}
          </select></label>
          <label>Country<input required value={draft.country} onChange={e => update('country', e.target.value)} /></label>
          <label>Currency<input required value={draft.currency} onChange={e => update('currency', e.target.value.toUpperCase())} maxLength={3} minLength={3} /></label>
          <label>Time zone<input required value={draft.timeZone} onChange={e => update('timeZone', e.target.value)} /></label>
          <label>Business address<input required value={draft.address} onChange={e => update('address', e.target.value)} /></label>
        </div>
        <p className="preview-note">Preview only. Details stay in this page session and are not submitted.</p>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button className="primary-button" type="submit">Review details <Icon name="arrow" size={18} /></button>
      </form>}
    </div>
    <button className="secondary-button" onClick={onBack}>Back to dashboard</button>
  </>
}
