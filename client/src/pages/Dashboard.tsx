import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusIcon, 
  PlayIcon, 
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  CogIcon,
  EyeIcon,
  ArrowTrendingUpIcon,
  DocumentTextIcon,
  SparklesIcon,
  BoltIcon
} from '@heroicons/react/24/outline';
import { scrapingAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

interface Stats {
  totalJobs: number;
  activeJobs: number;
  completedJobs: number;
  failedJobs: number;
  runningJobs: number;
  totalResults: number;
}

interface Job {
  _id: string;
  name: string;
  url: string;
  status: string;
  isActive: boolean;
  lastRun?: string;
  nextRun?: string;
  createdAt: string;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsResponse, jobsResponse] = await Promise.all([
        scrapingAPI.getStats(),
        scrapingAPI.getJobs(1, 5)
      ]);

      setStats(statsResponse.data.stats);
      setRecentJobs(jobsResponse.data.jobs);
    } catch (error: any) {
      toast.error('Error cargando datos del dashboard');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const runJob = async (jobId: string) => {
    try {
      await scrapingAPI.runJob(jobId);
      toast.success('Job ejecutándose...');
      loadDashboardData(); // Recargar datos
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error ejecutando job');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'running':
        return 'text-blue-600 bg-blue-100';
      case 'failed':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completado';
      case 'running':
        return 'Ejecutando';
      case 'failed':
        return 'Fallido';
      case 'pending':
        return 'Pendiente';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <XCircleIcon className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Error al cargar estadísticas</h3>
        <p className="mt-1 text-sm text-gray-500">
          No se pudieron cargar los datos del dashboard. Inténtalo de nuevo más tarde.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header mejorado */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">¡Bienvenido de vuelta! 👋</h1>
            <p className="text-blue-100 text-lg">Gestiona tus jobs de web scraping con IA</p>
          </div>
          <div className="flex space-x-3">
            <Link
              to="/jobs/create"
              className="bg-white text-blue-600 hover:bg-blue-50 font-semibold py-3 px-6 rounded-xl transition-all duration-200 flex items-center shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Crear Job
            </Link>
            <Link
              to="/jobs"
              className="bg-blue-500 hover:bg-blue-400 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 flex items-center"
            >
              <CogIcon className="h-5 w-5 mr-2" />
              Ver Todos
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards mejoradas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Total Jobs</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.totalJobs || 0}</p>
              <p className="text-xs text-green-600 mt-1">↗ +12% este mes</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
              <ChartBarIcon className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Activos</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.activeJobs || 0}</p>
              <p className="text-xs text-green-600 mt-1">↗ +5% esta semana</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
              <CheckCircleIcon className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Ejecutando</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.runningJobs || 0}</p>
              <p className="text-xs text-blue-600 mt-1">
                {stats?.runningJobs ? '🔄 En progreso' : '⏸ Inactivo'}
              </p>
            </div>
            <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl">
              <ClockIcon className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Resultados</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.totalResults || 0}</p>
              <p className="text-xs text-purple-600 mt-1">📊 Datos extraídos</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
              <DocumentTextIcon className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Jobs Recientes mejorados */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BoltIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Jobs Recientes</h2>
                <p className="text-sm text-gray-500">Tus últimos trabajos de scraping</p>
              </div>
            </div>
            <Link
              to="/jobs"
              className="text-blue-600 hover:text-blue-700 font-medium text-sm bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
            >
              Ver todos →
            </Link>
          </div>
        </div>

        <div className="p-6">
          {recentJobs.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-4">
                <SparklesIcon className="h-12 w-12 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">¡Comienza tu primer scraping!</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                Crea tu primer job para extraer y analizar datos web con inteligencia artificial.
              </p>
              <div className="flex justify-center space-x-4">
                <Link 
                  to="/jobs/create" 
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center shadow-lg"
                >
                  <PlusIcon className="h-5 w-5 mr-2" />
                  Crear Mi Primer Job
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {recentJobs.map((job, index) => (
                <div key={job._id} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all duration-200 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className={`w-3 h-3 rounded-full ${
                          job.status === 'completed' ? 'bg-green-500' :
                          job.status === 'running' ? 'bg-blue-500 animate-pulse' :
                          job.status === 'failed' ? 'bg-red-500' : 'bg-yellow-500'
                        }`}></div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-semibold text-gray-900 truncate">{job.name}</h4>
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(job.status)}`}>
                            {getStatusText(job.status)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 truncate mt-1">{job.url}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {job.lastRun ? `Última ejecución: ${new Date(job.lastRun).toLocaleString()}` : 'Nunca ejecutado'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => runJob(job._id)}
                        disabled={job.status === 'running'}
                        className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Ejecutar job"
                      >
                        <PlayIcon className="h-4 w-4" />
                      </button>
                      <Link
                        to={`/jobs/${job._id}`}
                        className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Ver detalles"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sección de acciones rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl p-6 border border-green-100">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <ArrowTrendingUpIcon className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Análisis Rápido</h3>
          </div>
          <p className="text-gray-600 mb-4">Analiza cualquier página web al instante con IA</p>
          <Link
            to="/jobs/create"
            className="inline-flex items-center text-green-600 hover:text-green-700 font-medium"
          >
            Comenzar análisis →
          </Link>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <ClockIcon className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Automatización</h3>
          </div>
          <p className="text-gray-600 mb-4">Programa jobs para ejecutarse automáticamente</p>
          <Link
            to="/jobs"
            className="inline-flex items-center text-purple-600 hover:text-purple-700 font-medium"
          >
            Configurar schedule →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;