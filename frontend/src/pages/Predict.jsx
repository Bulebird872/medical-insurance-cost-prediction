import { useState } from 'react'
import api from '../api'

const initialForm = {
  age: 30,
  sex: 'male',
  bmi: 25,
  children: 0,
  smoker: 'no',
  region: 'northeast',
}

export default function Predict() {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)
    try {
      const { data } = await api.post('/predict/', form)
      setResult(data)
    } catch (err) {
      const data = err.response?.data
      setError(data ? JSON.stringify(data) : 'Prediction failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="predict-page">
      <div className="card">
        <h2>Predict Insurance Cost</h2>
        <form onSubmit={handleSubmit} className="predict-form">
          <label>
            Age
            <input
              name="age"
              type="number"
              min="0"
              max="120"
              value={form.age}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Sex
            <select name="sex" value={form.sex} onChange={handleChange}>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>
          <label>
            BMI
            <input
              name="bmi"
              type="number"
              step="0.1"
              min="10"
              max="60"
              value={form.bmi}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Children
            <input
              name="children"
              type="number"
              min="0"
              max="20"
              value={form.children}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Smoker
            <select name="smoker" value={form.smoker} onChange={handleChange}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </label>
          <label>
            Region
            <select name="region" value={form.region} onChange={handleChange}>
              <option value="northeast">Northeast</option>
              <option value="northwest">Northwest</option>
              <option value="southeast">Southeast</option>
              <option value="southwest">Southwest</option>
            </select>
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'Predicting…' : 'Predict'}
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </div>
      {result && (
        <div className="card result-card">
          <h3>Prediction Report</h3>
          <p className="result-amount">
            Estimated Medical Insurance Cost:{' '}
            <strong>
              $
              {result.predicted_charges.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              / year
            </strong>
          </p>
          <table>
            <tbody>
              <tr>
                <td>Age</td>
                <td>{result.age}</td>
              </tr>
              <tr>
                <td>Sex</td>
                <td>{result.sex}</td>
              </tr>
              <tr>
                <td>BMI</td>
                <td>{result.bmi}</td>
              </tr>
              <tr>
                <td>Children</td>
                <td>{result.children}</td>
              </tr>
              <tr>
                <td>Smoker</td>
                <td>{result.smoker}</td>
              </tr>
              <tr>
                <td>Region</td>
                <td>{result.region}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
