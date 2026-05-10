import { useState, useEffect, useCallback } from 'react';
import { listModel } from '../services/listModel';
import { taskModel } from '../services/taskModel';

export function useTodos() {
  const [lists, setLists] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activeListId, setActiveListId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Carregar listas
  const fetchLists = useCallback(async () => {
    try {
      const data = await listModel.getAll();
      setLists(data);
      if (data.length > 0 && !activeListId) setActiveListId(data[0].id);
    } catch (error) {
      console.error('Erro ao buscar listas:', error);
    }
  }, [activeListId]);

  // Carregar tarefas da lista ativa
  const fetchTasks = useCallback(async () => {
    if (!activeListId) return setTasks([]);
    setLoading(true);
    try {
      const data = await taskModel.getByListId(activeListId);
      setTasks(data);
    } catch (error) {
      console.error('Erro ao buscar tarefas:', error);
    } finally {
      setLoading(false);
    }
  }, [activeListId]);

  useEffect(() => { fetchLists(); }, [fetchLists]);
  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Ações de Lista
  const addList = async (title) => {
    const newList = await listModel.create(title);
    setLists([...lists, newList]);
    setActiveListId(newList.id);
  };

  const removeList = async (id) => {
    await listModel.delete(id);
    setLists(lists.filter(l => l.id !== id));
    if (activeListId === id) setActiveListId(null);
  };

  // Ações de Tarefa
  const addTask = async (title) => {
    if (!activeListId) return;
    const newTask = await taskModel.create(activeListId, title);
    setTasks([newTask, ...tasks]);
  };

  const editTask = async (id, newTitle) => {
    const updatedTask = await taskModel.updateTitle(id, newTitle);
    setTasks(tasks.map(t => t.id === id ? updatedTask : t));
  };

  const toggleTask = async (id, currentStatus) => {
    const updated = await taskModel.toggleComplete(id, currentStatus);
    setTasks(tasks.map(t => t.id === id ? updated : t));
  };

  const removeTask = async (id) => {
    await taskModel.delete(id);
    setTasks(tasks.filter(t => t.id !== id));
  };

  return {
    lists, activeListId, setActiveListId, addList, removeList,
    tasks, addTask, toggleTask, removeTask, editTask, loading
  };
}