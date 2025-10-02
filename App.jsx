import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function App(){
  const [projects, setProjects] = useState([])
  const [name, setName] = useState('')

  useEffect(()=>{ fetchProjects() },[])

  async function fetchProjects(){
    try{
      const res = await axios.get('http://localhost:4000/api/projects')
      setProjects(res.data)
    }catch(err){
      console.error(err)
    }
  }

  async function addProject(){
    if(!name) return alert('Nombre requerido')
    await axios.post('http://localhost:4000/api/projects', { name, locality:'-', type:'-', status:'formulation', budget:0 })
    setName('')
    fetchProjects()
  }

  return (
    <div>
      <div className="header"><div>SECPLAC - App Escritorio</div><div>v0.1</div></div>
      <div className="container">
        <div className="card">
          <h3>Agregar proyecto</h3>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="Nombre" />
          <button onClick={addProject}>Agregar</button>
        </div>

        <div className="card">
          <h3>Proyectos</h3>
          {projects.map(p=> (
            <div key={p.id} style={{padding:'8px 0', borderBottom:'1px solid #eee'}}>
              <strong>{p.name}</strong><div style={{fontSize:12,color:'#666'}}>{p.locality} • {p.type} • {p.status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
