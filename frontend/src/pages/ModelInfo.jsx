import { useEffect, useState } from 'react'
import api from '../api'

export default function ModelInfo() {
  const [info, setInfo] = useState(null)

  useEffect(() => {
    api.get('/model-info/').then((res) => setInfo(res.data))
  }, [])

  if (!info) return <p>Loading…</p>

  const maxImportance = Math.max(
    ...info.feature_importance.map((f) => f.importance),
    1e-9
  )

  return (
    <div className="card">
      <h2>Model Information</h2>
      <p>
        Best model: <strong>{info.best_model}</strong>
      </p>
      <h3>Model Comparison</h3>
      <table>
        <thead>
          <tr>
            <th>Model</th>
            <th>R²</th>
            <th>MAE</th>
            <th>RMSE</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(info.metrics).map(([name, m]) => (
            <tr key={name} className={name === info.best_model ? 'best-row' : ''}>
              <td>{name}</td>
              <td>{m.r2}</td>
              <td>${m.mae.toLocaleString()}</td>
              <td>${m.rmse.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Feature Importance</h3>
      <div className="importance-bars">
        {info.feature_importance.map((f) => (
          <div key={f.feature} className="importance-row">
            <span className="importance-label">{f.feature}</span>
            <div className="importance-bar-track">
              <div
                className="importance-bar"
                style={{ width: `${(f.importance / maxImportance) * 100}%` }}
              />
            </div>
            <span>{f.importance}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
