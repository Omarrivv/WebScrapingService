import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon, PlayIcon, ClockIcon, EyeIcon, DocumentTextIcon, SparklesIcon, ChatBubbleLeftRightIcon, LinkIcon, ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';
import { scrapingAPI } from '../services/api';
import { useSocket } from '../contexts/SocketContext';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';

// Interfaces actualizadas para el Job y los Resultados
interface Link {
  href: string;
  text: string;
}

interface ResultData {
  pageTitle: string;
  aiSummary: string;
  promptUsed: string;
  extractedTextLength: number;
  links: Link[];
  linkCount: number;
}

interface Result {
  data: ResultData;
  timestamp: string;
  executionTime: number;
  screenshot?: string;
}

interface Job {
  _id: string;
  name: string;
  url: string;
  prompt?: string;
  schedule?: string;
  status: string;
  isActive: boolean;
  lastRun?: string;
  nextRun?: string;
  results: Array<Result>;
  settings: any;
  createdAt: string;
}

const JobDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { socket, subscribeToJob, unsubscribeFromJob } = useSocket();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState<Result | null>(null);

  useEffect(() => {
    if (id) {
      loadJob();
      subscribeToJob(id);
      return () => unsubscribeFromJob(id);
    }
  }, [id]);

  useEffect(() => {
    if (socket && id) {
      const handleJobCompleted = (data: { result: Result }) => {
        toast.success('¡Job completado exitosamente!');
        setJob(prev => {
          if (!prev) return null;
          const newJobState = {
            ...prev,
            status: 'completed',
            results: [data.result, ...prev.results].slice(0, 100),
          };
          // Si el resultado abierto es el que se acaba de completar, actualízalo
          if (selectedResult && selectedResult.timestamp === data.result.timestamp) {
            setSelectedResult(data.result);
          }
          return newJobState;
        });
      };

      socket.on(`job-${id}-completed`, handleJobCompleted);
      return () => { socket.off(`job-${id}-completed`, handleJobCompleted); };
    }
  }, [socket, id, selectedResult]);

  const loadJob = async () => {
    try {
      setLoading(true);
      const response = await scrapingAPI.getJob(id!);
      setJob(response.data.job);
      if (response.data.job.results.length > 0) {
        setSelectedResult(response.data.job.results[0]);
      }
    } catch (error) {
      toast.error('Error cargando job');
      navigate('/jobs');
    } finally {
      setLoading(false);
    }
  };

  const runJob = async () => {
    try {
      await scrapingAPI.runJob(id!);
      toast.success('Job ejecutándose...');
      setJob(prev => (prev ? { ...prev, status: 'running' } : null));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error ejecutando job');
    }
  };

  const getStatusColor = (status: string) => {
    return {
      completed: 'text-green-600 bg-green-100',
      running: 'text-blue-600 bg-blue-100',
      failed: 'text-red-600 bg-red-100',
      pending: 'text-yellow-600 bg-yellow-100',
      paused: 'text-gray-600 bg-gray-100'
    }[status] || 'text-gray-600 bg-gray-100';
  };

  if (loading) return <div className="flex items-center justify-center py-12"><LoadingSpinner size="large" /></div>;
  if (!job) return <div className="text-center py-12"><p className="text-gray-500">Job no encontrado</p></div>;

  return (
    <div className="space-y-6">
      {/* Header con título y botón de volver */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/jobs')} className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900">
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Volver a Jobs
        </button>
        <button onClick={runJob} disabled={job.status === 'running'} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-gray-400">
          <PlayIcon className="h-5 w-5 mr-2" />
          {job.status === 'running' ? 'Ejecutando...' : 'Ejecutar Ahora'}
        </button>
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna de Información */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Información del Job</h2>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">Nombre</dt>
                <dd className="text-sm text-gray-900">{job.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">URL</dt>
                <dd className="text-sm text-gray-900 truncate"><a href={job.url} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">{job.url}</a></dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">Estado</dt>
                <dd className={`text-sm font-semibold px-2 py-1 rounded-full ${getStatusColor(job.status)}`}>{job.status}</dd>
              </div>
              {job.schedule && (
                <div className="flex justify-between">
                  <dt className="text-sm font-medium text-gray-500">Schedule</dt>
                  <dd className="text-sm text-gray-900 font-mono">{job.schedule}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">Última ejecución</dt>
                <dd className="text-sm text-gray-900">{job.lastRun ? new Date(job.lastRun).toLocaleString() : 'N/A'}</dd>
              </div>
            </dl>
          </div>
          {job.prompt && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Prompt Personalizado</h2>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md font-mono">{job.prompt}</p>
            </div>
          )}
        </div>

        {/* Columna de Resultados */}
        <div className="lg:col-span-2 card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Historial de Resultados</h2>
          {job.results.length > 0 ? (
            <ul className="space-y-3">
              {job.results.map((result, index) => (
                <li key={index} onClick={() => setSelectedResult(result)} className="p-3 rounded-lg hover:bg-gray-50 cursor-pointer border">
                  <div className="flex justify-between items-center">
                    <p className="font-medium text-gray-800">{result.data.pageTitle}</p>
                    <span className="text-sm text-gray-500">{new Date(result.timestamp).toLocaleString()}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10">
              <DocumentTextIcon className="h-12 w-12 mx-auto text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Sin resultados</h3>
              <p className="mt-1 text-sm text-gray-500">Ejecuta el job para ver los resultados aquí.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Resultado Detallado */}
      {selectedResult && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
          <div className="relative mx-auto p-6 border w-11/12 max-w-4xl shadow-lg rounded-2xl bg-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{selectedResult.data.pageTitle}</h3>
                <p className="text-sm text-gray-500">Resultado de {new Date(selectedResult.timestamp).toLocaleString()} ({selectedResult.executionTime}ms)</p>
              </div>
              <button onClick={() => setSelectedResult(null)} className="text-gray-400 hover:text-gray-600 text-3xl font-bold">&times;</button>
            </div>
            
            <div className="max-h-[80vh] overflow-y-auto pr-4 -mr-4 space-y-6">
              {/* Resumen con IA */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center"><SparklesIcon className="h-6 w-6 mr-2 text-primary-500"/>Análisis con IA</h4>
                <div className="prose prose-sm max-w-none text-gray-700">
                  <ReactMarkdown>{selectedResult.data.aiSummary || 'No se pudo generar un resumen.'}</ReactMarkdown>
                </div>
              </div>

              {/* Enlaces Extraídos */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center"><LinkIcon className="h-6 w-6 mr-2 text-blue-500"/>Enlaces Encontrados ({selectedResult.data.linkCount})</h4>
                {selectedResult.data.links && selectedResult.data.links.length > 0 ? (
                  <ul className="space-y-2 max-h-60 overflow-y-auto">
                    {selectedResult.data.links.map((link, i) => (
                      <li key={i} className="flex items-start">
                        <LinkIcon className="h-4 w-4 mr-2 mt-1 text-gray-400 flex-shrink-0"/>
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm break-all">
                          {link.text || link.href}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">No se encontraron enlaces en esta página.</p>
                )}
              </div>

              {/* Prompt Utilizado */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-md font-semibold text-gray-800 mb-2 flex items-center"><ChatBubbleLeftRightIcon className="h-5 w-5 mr-2 text-gray-500"/>Prompt Utilizado</h4>
                <p className="text-gray-700 font-mono text-sm bg-gray-100 p-2 rounded">{selectedResult.data.promptUsed}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
