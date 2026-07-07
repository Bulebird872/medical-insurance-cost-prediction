import { useEffect, useState } from 'react'
import api from '../api'

const ORDER_FIELDS = [
  { value: '-created_at', label: 'Newest first' },
  { value: 'created_at', label: 'Oldest first' },
  { value: '-predicted_charges', label: 'Cost (high to low)' },
  { value: 'predicted_charges', label: 'Cost (low to high)' },
  { value: 'age', label: 'Age (asc)' },
  { value: '-age', label: 'Age (desc)' },
  { value: 'bmi', label: 'BMI (asc)' },
  { value: '-bmi', label: 'BMI (desc)' },
]

export default function History() {
  const [rows, setRows] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [ordering, setOrdering] = useState('-created_at')
  const [filters, setFilters] = useState({ sex: '', smoker: '', region: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const params = { page, ordering }
    if (search) params.search = search
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params[key] = value
    })
    setLoading(true)
    api
      .get('/history/', { params })
      .then((res) => {
        setRows(res.data.results)
        setCount(res.data.count)
      })
      .finally(() => setLoading(false))
  }, [page, search, ordering, filters])

  const totalPages = Math.max(1, Math.ceil(count / 10))

  return (
    <div className="card">
      <h2>Prediction History</h2>
      <div className="toolbar">
        <input
          placeholder="Search…"
          value={search}
          onChange={(e) => {
            setPage(1)
            setSearch(e.target.value)
          }}
        />
        <select
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
        >
          {ORDER_FIELDS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          value={filters.sex}
          onChange={(e) => {
            setPage(1)
            setFilters({ ...filters, sex: e.target.value })
          }}
        >
          <option value="">All sexes</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <select
          value={filters.smoker}
          onChange={(e) => {
            setPage(1)
            setFilters({ ...filters, smoker: e.target.value })
          }}
        >
          <option value="">Smoker: any</option>
          <option value="yes">Smoker</option>
          <option value="no">Non-smoker</option>
        </select>
        <select
          value={filters.region}
          onChange={(e) => {
            setPage(1)
            setFilters({ ...filters, region: e.target.value })
          }}
        >
          <option value="">All regions</option>
          <option value="northeast">Northeast</option>
          <option value="northwest">Northwest</option>
          <option value="southeast">Southeast</option>
          <option value="southwest">Southwest</option>
        </select>
      </div>
      {loading ? (
        <p>Loading…</p>
      ) : (
        <table className="history-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Age</th>
              <th>Sex</th>
              <th>BMI</th>
              <th>Children</th>
              <th>Smoker</th>
              <th>Region</th>
              <th>Predicted Cost</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan="9">No predictions yet.</td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.username}</td>
                <td>{r.age}</td>
                <td>{r.sex}</td>
                <td>{r.bmi}</td>
                <td>{r.children}</td>
                <td>{r.smoker}</td>
                <td>{r.region}</td>
                <td>
                  $
                  {r.predicted_charges.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
                <td>{new Date(r.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="pagination">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Prev
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  )
}
