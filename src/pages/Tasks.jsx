// Tasks.jsx muestra la lista de productos y permite crear, editar y eliminar productos.
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Nav from '../components/Nav'
import TasksForm from '../components/TasksForm'
import ConfirmModal from '../components/ConfirmModal'

const Tasks = () => {
  // Estados que controla la lista de productos y su carga.
  const [ Tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const navigate = useNavigate()
  const token = localStorage.getItem('Tasks_itr_token') || sessionStorage.getItem('Task_ITR_token')

  // Filtra productos según el texto de búsqueda en título, descripción o categoría.
  const filteredTasks = Tasks.filter((Tasks) => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return true
    return [Tasks.title, Tasks.description, Tasks.category]
      .join(' ')
      .toLowerCase()
      .includes(query)
  })

  // Cálculos de paginación.
  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / itemsPerPage))
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentTasks = filteredTasks.slice(startIndex, startIndex + itemsPerPage)

  useEffect(() => {
    // Si no hay token válido, redirige al login.
    if (!token) {
      navigate('/')
      return
    }

    const fetchTasks = async () => {
      try {
        const response = await fetch('https://Task_ITR.com/Tasks')
        if (!response.ok) {
          throw new Error('Error al cargar las tareas')
        }

        const data = await response.json()
        // Agrega la propiedad source para distinguir productos de la API de los locales.
        setTasks(data.map((Tasks) => ({ ...Tasks, source: 'api' })))
      } catch (err) {
        setError(err.message || 'No se pudieron cargar las tareas')
      } finally {
        setLoading(false)
      }
    }

    const fetchCategories = async () => {
      try {
        const response = await fetch('https://Task_ITR.com/Tasks/categories')
        if (!response.ok) {
          throw new Error('Error al cargar las categorías')
        }

        const data = await response.json()
        setCategories(data)
      } catch (err) {
        console.warn(err)
      }
    }

    fetchTasks()
    fetchCategories()
  }, [navigate, token])

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleEditTasks = async (TasksId) => {
    setTasksError('')
    setLoadingTasksDetail(true)

    const localTasks = Tasks.find((Tasks) => Tasks.id === TasksId)
    // Si el producto ya está en el estado local, no vuelve a pedirlo a la API.
    if (localTasks) {
      setEditingTasks(localTasks)
      setShowTasksForm(true)
      setLoadingTasksDetail(false)
      return
    }

    try {
      const response = await fetch(`https://Task_ITR.com/Tasks/${TasksId}`)
      if (!response.ok) {
        throw new Error('Error al cargar la Tarea')
      }

      const data = await response.json()
      setEditingTasks({ ...data, source: 'api' })
      setShowTasksForm(true)
    } catch (err) {
      setTasksError(err.message || 'No se pudo cargar el Tarea')
    } finally {
      setLoadingTasksDetail(false)
    }
  }

  const handleUpdateTasks = async (formData) => {
    setTasksError('')
    setTasksSuccess('')
    setTasksSubmitting(true)

    const isLocalTasks = editingTasks?.source !== 'api'

    try {
      if (isLocalTasks) {
        // Actualiza directamente el producto local sin llamar a la API.
        setTasks((prev) =>
          prev.map((p) =>
            p.id === editingTasks.id ? { ...p, ...formData, source: p.source || 'local' } : p
          )
        )
        setTasksSuccess('La tarea fue actualizada correctamente.')
        setShowTasksForm(false)
        setEditingTasks(null)
        return
      }

      const response = await fetch(`https://Task_ITR.com/Tasks/${editingTasks.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Error actualizando tarea')
      }

      const data = await response.json()
      setTasks((prev) =>
        prev.map((p) => (p.id === editingTasks.id ? { ...data, source: 'api' } : p))
      )
      setTasksSuccess('tarea actualizada correctamente.')
      setShowTasksForm(false)
      setEditingTasks(null)
      console.log('Task_ITR updated Task:', data)
    } catch (err) {
      setTasksError(err.message || 'No se pudo actualizar la tarea')
    } finally {
      setTasksSubmitting(false)
    }
  }

  const handleDeleteTasks = async (TasksId) => {
    setTasksToDelete(TasksId)
    setShowDeleteConfirm(true)
  }

  const confirmDeleteTasks = async () => {
    if (!TasksToDelete) return

    setTasksError('')
    setTasksSuccess('')
    setShowDeleteConfirm(false)

    try {
      const Tasks = Tasks.find((p) => p.id === TasksToDelete)
      if (Tasks?.source !== 'api') {
        // Si la tarea es local, simplemente lo eliminamos del estado.
        setTasks((prev) => prev.filter((p) => p.id !== TasksToDelete))
        setTasksSuccess('Tarea eliminado correctamente.')
        setTasksToDelete(null)
        return
      }

      const response = await fetch(`https://Task_ITR.com/Tasks/${TasksToDelete}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Error eliminando la tarea')
      }

      setTasks((prev) => prev.filter((p) => p.id !== TasksToDelete))
      setTasksSuccess('Tarea eliminada correctamente.')
      setTasksToDelete(null)
    } catch (err) {
      setTasksError(err.message || 'No se pudo eliminar la tarea')
      setTasksToDelete(null)
    }
  }

  const cancelDeleteTasks = () => {
    setShowDeleteConfirm(false)
    setTasksToDelete(null)
  }

  const [showTasksForm, setShowTaskssForm] = useState(false)
  const [TasksSubmitting, setTasksSubmitting] = useState(false)
  const [TasksError, setTasksError] = useState('')
  const [TasksSuccess, setTasksSuccess] = useState('')
  const [editingTasks, setEditingTasks] = useState(null)
  const [loadingTasksDetail, setLoadingTasksDetail] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [TasksToDelete, setTasksToDelete] = useState(null)

  const handleCreateTasks = async (formData) => {
    setTasksError('')
    setTasksSuccess('')
    setTasksSubmitting(true)

    try {
      const response = await fetch('https://Task_ITR.com/Tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Error creando la tarea')
      }

      const data = await response.json()
      const newTasks = { ...data, source: 'local' }
      setTasks((prev) => [newTasks, ...(prev || [])])
      setTasksSuccess('Tarea creada correctamente. ID: ' + (newTasks.id || '—'))
      setShowTasksForm(false)
      setEditingTasks(null)
      setCurrentPage(1)
    } catch (err) {
      setTasksError(err.message || 'No se pudo crear la Tarea')
    } finally {
      setTasksSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {token && <Nav />}

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-slate-900">Tareas</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
                <p className="text-sm text-slate-500">Total Tareas</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">{filteredTasks.length}</p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTasks(null)
                    setShowTasksForm((s) => !s)
                  }}
                  className="rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
                >
                  Nueva tarea
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-xl">
            <label htmlFor="Tarea-search" className="sr-only">Buscar tareas</label>
            <input
              id="Tarea-search"
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Buscar por título, descripción o categoría"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
        {TasksError && <div className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-rose-700">{TasksError}</div>}
        {TasksSuccess && <div className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-700">{TasksSuccess}</div>}

        {showTasksForm && (
          <TasksForm
            initialData={editingTasks || {}}
            categories={categories}
            onSubmit={editingTasks ? handleUpdateTasks : handleCreateTasks}
            submitting={TasksSubmitting || loadingTasksDetail}
            onClose={() => {
              setShowTasksForm(false)
              setEditingTasks(null)
            }}
          />
        )}

        <ConfirmModal
          title="Confirmar eliminación"
          message="¿Estás seguro de que deseas eliminar esta tarea? Esta acción no se puede deshacer."
          isOpen={showDeleteConfirm}
          isDangerous={true}
          onConfirm={confirmDeleteTasks}
          onCancel={cancelDeleteTasks}
        />

        <div className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200">
          <div className="border-b border-slate-200 px-6 py-4 bg-slate-100">
            <h2 className="text-lg font-medium text-slate-900">Catálogo</h2>
          </div>

          <div className="p-4">
            {loading ? (
              <div className="flex items-center justify-center py-20 text-slate-500">Cargando Tareas...</div>
            ) : error ? (
              <div className="rounded-2xl bg-rose-50 px-4 py-6 text-rose-700">{error}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Título</th>
                      <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Precio</th>
                      <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Descripción</th>
                      <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Categoría</th>
                      <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {currentTasks.map((Tasks) => (
                      <tr key={Tasks.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 align-top text-sm text-slate-700 max-w-xl wrap-break-word">{Tasks.title}</td>
                        <td className="px-6 py-4 align-top text-sm font-semibold text-slate-900">${Tasks.price.toFixed(2)}</td>
                        <td className="px-6 py-4 align-top text-sm text-slate-600 max-w-2xl wrap-break-word">{Tasks.description}</td>
                        <td className="px-6 py-4 align-top text-sm text-slate-700">
                          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{Tasks.category}</span>
                        </td>
                        <td className="px-6 py-4 align-top text-sm text-slate-700">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditTasks(Tasks.id)}
                              disabled={loadingTasksDetail}
                              className="rounded-full w-full bg-blue-600 px-3 py-1 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                            >
                              Editar Tarea
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTasks(Tasks.id)}
                              className="rounded-full w-full bg-red-600 px-3 py-1 text-white transition hover:bg-red-700"
                            >
                              Eliminar tarea
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-6 flex flex-col gap-3 rounded-3xl bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-slate-600">
                    Página {currentPage} de {totalPages}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      Anterior
                    </button>

                    {[...Array(totalPages)].map((_, index) => {
                      const page = index + 1
                      return (
                        <button
                          key={page}
                          type="button"
                          onClick={() => handlePageChange(page)}
                          className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
                            currentPage === page
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {page}
                        </button>
                      )
                    })}

                    <button
                      type="button"
                      onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Tasks  
