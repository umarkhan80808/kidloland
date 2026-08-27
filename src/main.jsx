import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const STORAGE_KEY = 'kidloland-registrations'
const initialForm = { name: '', day: '', month: '', year: '', email: '' }

function readRegistrations() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function App() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [registrations, setRegistrations] = useState(readRegistrations)
  const [showSuccess, setShowSuccess] = useState(() => readRegistrations().length > 0)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function validate() {
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!form.day || !form.month || !form.year) {
      nextErrors.birthDate = 'Please enter your complete birth date.'
    } else {
      const date = new Date(Number(form.year), Number(form.month) - 1, Number(form.day))
      const isValidDate = date.getFullYear() === Number(form.year)
        && date.getMonth() === Number(form.month) - 1
        && date.getDate() === Number(form.day)
      if (!isValidDate) nextErrors.birthDate = 'Please enter a valid date.'
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    return nextErrors
  }

  function submitForm(event) {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    const registration = {
      name: form.name.trim(),
      birthdate: `${form.day}/${form.month}/${form.year}`,
      email: form.email.trim(),
    }
    const nextRegistrations = [...registrations, registration]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRegistrations))
    setRegistrations(nextRegistrations)
    setForm(initialForm)
    setErrors({})
    setShowSuccess(true)
  }

  function addAnotherUser() {
    setShowSuccess(false)
    setErrors({})
  }

  return (
    <main className="page-shell">
      <section className="registration-card" aria-labelledby="page-title">
        <div className="brand-mark" aria-hidden="true">K</div>
        {showSuccess ? (
          <ResultView registrations={registrations} onAddAnother={addAnotherUser} />
        ) : (
          <>
            <header className="card-header">
              <p className="eyebrow">KIDLOLAND</p>
              <h1 id="page-title">Welcome User</h1>
              <p className="subtitle">Please enter your details</p>
            </header>
            <form onSubmit={submitForm} noValidate>
              <div className="field-group">
                <label htmlFor="name">Name</label>
                <input id="name" name="name" type="text" value={form.name} onChange={updateField} aria-invalid={Boolean(errors.name)} />
                {errors.name && <p className="error-message">{errors.name}</p>}
              </div>
              <fieldset className="field-group date-group">
                <legend>Birth Date</legend>
                <div className="date-fields">
                  <label><span>Day</span><input name="day" type="number" min="1" max="31" placeholder="DD" value={form.day} onChange={updateField} aria-label="Birth day" /></label>
                  <label><span>Month</span><input name="month" type="number" min="1" max="12" placeholder="MM" value={form.month} onChange={updateField} aria-label="Birth month" /></label>
                  <label><span>Year</span><input name="year" type="number" min="1900" max="2100" placeholder="YYYY" value={form.year} onChange={updateField} aria-label="Birth year" /></label>
                </div>
                {errors.birthDate && <p className="error-message">{errors.birthDate}</p>}
              </fieldset>
              <div className="field-group">
                <label htmlFor="email">Email Id</label>
                <input id="email" name="email" type="email" value={form.email} onChange={updateField} aria-invalid={Boolean(errors.email)} />
                {errors.email && <p className="error-message">{errors.email}</p>}
              </div>
              <button className="submit-button" type="submit">Submit <span aria-hidden="true">→</span></button>
            </form>
          </>
        )}
      </section>
    </main>
  )
}

function ResultView({ registrations, onAddAnother }) {
  return (
    <div className="result-view">
      <header className="card-header">
        <p className="success-icon" aria-hidden="true">✓</p>
        <h1>Registration Successful</h1>
        <p className="subtitle">Your details are submitted successfully.</p>
      </header>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">Submitted registration details</caption>
          <thead><tr><th>Name</th><th>Birthdate</th><th>Email Id</th></tr></thead>
          <tbody>{registrations.map((registration, index) => <tr key={`${registration.email}-${index}`}><td>{registration.name}</td><td>{registration.birthdate}</td><td>{registration.email}</td></tr>)}</tbody>
        </table>
      </div>
      <button className="secondary-button" type="button" onClick={onAddAnother}>Add another user</button>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
