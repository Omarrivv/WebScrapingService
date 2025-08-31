import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  ArrowLeftIcon, 
  SparklesIcon, 
  CogIcon, 
  BellIcon,
  InformationCircleIcon,
  ClockIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import { scrapingAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

interface JobForm {
  name: string;
  url: string;
  prompt?: string;
  schedule?: string;
  settings: {
    delay?: number;
    randomDelay?: boolean;
    minDelay?: number;
    maxDelay?: number;
    screenshot?: boolean;
    timeout?: number;
    retryAttempts?: number;
    waitForSelector?: string;
    userAgent?: string;
    respectRobotsTxt?: boolean;
    waitForNetworkIdle?: boolean;
  };
  notifications: {
    email: boolean;
    webhook?: string;
  };
}

const CreateJob: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('basic');
  const [recommendedSettings, setRecommendedSettings] = useState<any>(null);
  
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<JobForm>({
    defaultValues: {
      settings: { 
        screenshot: false,
        delay: 1000,
        randomDelay: false,
        minDelay: 500,
        maxDelay: 3000,
        timeout: 60000,
        retryAttempts: 3,
        respectRobotsTxt: true,
        waitForNetworkIdle: true
      },
      notifications: { email: true }
    }
  });

  const watchUrl = watch('url');
  const watchRandomDelay = watch('settings.randomDelay');

  // Obtener configuración recomendada cuando cambia la URL
  useEffect(() => {
    if (watchUrl && watchUrl.startsWith('http')) {
      fetchRecommendedSettings(watchUrl);
    }
  }, [watchUrl]);

  const fetchRecommendedSettings = async (url: string) => {
    try {
      const response = await scrapingAPI.getRecommendedConfig(url);
      setRecommendedSettings(response.data.recommended);
    } catch (error) {
      console.error('Error obteniendo configuración recomendada:', error);
    }
  };

  const applyRecommendedSettings = () => {
    if (recommendedSettings) {
      Object.keys(recommendedSettings).forEach(key => {
        setValue(`settings.${key}` as any, recommendedSettings[key]);
      });
      toast.success('Configuración recomendada aplicada');
    }
  };

  const onSubmit = async (data: JobForm) => {
    try {
      await scrapingAPI.createJob(data);
      toast.success('Job creado exitosamente');
      navigate('/jobs');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error creando job');
    }
  };

  const tabs = [
    { id: 'basic', name: 'Básico', icon: InformationCircleIcon },
    { id: 'ai', name: 'IA & Prompt', icon: SparklesIcon },
    { id: 'advanced', name: 'Avanzado', icon: CogIcon },
    { id: 'notifications', name: 'Notificaciones', icon: BellIcon }
  ];

  return (
    <div className="space-y-6">
      {/* Header mejorado */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/jobs')} 
            className="text-white/80 hover:text-white transition-colors"
          >
            <ArrowLeftIcon className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Crear Nuevo Job</h1>
            <p className="text-blue-100">Configura un job inteligente de web scraping con IA</p>
          </div>
        </div>
      </div>

      {/* Configuración recomendada */}
      {recommendedSettings && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <SparklesIcon className="h-5 w-5 text-blue-600" />
              <div>
                <h3 className="text-sm font-semibold text-blue-900">Configuración Recomendada</h3>
                <p className="text-xs text-blue-700">Detectamos configuraciones optimizadas para este dominio</p>
              </div>
            </div>
            <button
              type="button"
              onClick={applyRecommendedSettings}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium bg-white px-3 py-1 rounded-lg border border-blue-200 hover:bg-blue-50"
            >
              Aplicar
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Tabs de navegación */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Tab: Básico */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <InformationCircleIcon className="h-5 w-5 mr-2 text-blue-500" />
                    Información Básica
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nombre del Job</label>
                      <input
                        {...register('name', { required: 'El nombre es requerido' })}
                        type="text"
                        className="input-field"
                        placeholder="Ej: Análisis de noticias tecnológicas"
                      />
                      {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">URL a Analizar</label>
                      <input
                        {...register('url', { 
                          required: 'La URL es requerida',
                          pattern: { value: /^https?:\/\/.+/, message: 'URL inválida' }
                        })}
                        type="url"
                        className="input-field"
                        placeholder="https://ejemplo.com/articulo"
                      />
                      {errors.url && <p className="mt-1 text-sm text-red-600">{errors.url.message}</p>}
                    </div>
                  </div>
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <ClockIcon className="h-4 w-4 mr-1" />
                      Programación Automática (Opcional)
                    </label>
                    <input 
                      {...register('schedule')} 
                      type="text" 
                      className="input-field" 
                      placeholder="0 */6 * * * (cada 6 horas)"
                    />
                    <p className="mt-2 text-sm text-gray-500">
                      Usa formato cron para ejecuciones automáticas. 
                      <a href="https://crontab.guru/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-1">
                        Ayuda con cron →
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: IA & Prompt */}
            {activeTab === 'ai' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <SparklesIcon className="h-5 w-5 mr-2 text-purple-500" />
                    Instrucciones para la IA
                  </h2>
                  <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-4">
                    <p className="text-sm text-purple-800">
                      💡 <strong>Tip:</strong> Sé específico en tus instrucciones. Por ejemplo: "Extrae todos los precios y nombres de productos" 
                      en lugar de "analiza la página".
                    </p>
                  </div>
                  <textarea
                    {...register('prompt')}
                    rows={6}
                    className="input-field"
                    placeholder="Ejemplo de prompts efectivos:&#10;&#10;• Extrae todos los títulos de artículos y sus fechas de publicación&#10;• Lista los precios de productos con sus nombres y descripciones&#10;• Identifica las personas mencionadas y sus roles en la empresa&#10;• Resume los puntos clave de este artículo en 3 bullets&#10;&#10;Si lo dejas vacío, se generará un análisis general automático."
                  />
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <h4 className="text-sm font-semibold text-green-800 mb-2">✅ Prompts Efectivos</h4>
                      <ul className="text-xs text-green-700 space-y-1">
                        <li>• Específicos y claros</li>
                        <li>• Solicitan datos estructurados</li>
                        <li>• Incluyen formato deseado</li>
                      </ul>
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <h4 className="text-sm font-semibold text-red-800 mb-2">❌ Evitar</h4>
                      <ul className="text-xs text-red-700 space-y-1">
                        <li>• Instrucciones vagas</li>
                        <li>• "Analiza todo"</li>
                        <li>• Múltiples tareas complejas</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Configuración Avanzada */}
            {activeTab === 'advanced' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <CogIcon className="h-5 w-5 mr-2 text-gray-500" />
                    Configuración Avanzada
                  </h2>
                  
                  {/* Delays y Esperas */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-6">
                    <h3 className="text-md font-semibold text-gray-800 mb-3">⏱️ Delays y Esperas</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="flex items-center space-x-2 mb-3">
                          <input 
                            {...register('settings.randomDelay')} 
                            type="checkbox" 
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                          />
                          <span className="text-sm font-medium text-gray-700">Usar delay aleatorio</span>
                        </label>
                        {watchRandomDelay ? (
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">Min (ms)</label>
                              <input
                                {...register('settings.minDelay', { min: 0, max: 30000 })}
                                type="number"
                                className="input-field text-sm"
                                placeholder="500"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">Max (ms)</label>
                              <input
                                {...register('settings.maxDelay', { min: 0, max: 30000 })}
                                type="number"
                                className="input-field text-sm"
                                placeholder="3000"
                              />
                            </div>
                          </div>
                        ) : (
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Delay fijo (ms)</label>
                            <input
                              {...register('settings.delay', { min: 0, max: 60000 })}
                              type="number"
                              className="input-field text-sm"
                              placeholder="1000"
                            />
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Timeout (ms)</label>
                        <input
                          {...register('settings.timeout', { min: 5000, max: 300000 })}
                          type="number"
                          className="input-field text-sm"
                          placeholder="60000"
                        />
                        <p className="text-xs text-gray-500 mt-1">Tiempo máximo de espera</p>
                      </div>
                    </div>
                  </div>

                  {/* Reintentos */}
                  <div className="bg-yellow-50 rounded-xl p-4 mb-6">
                    <h3 className="text-md font-semibold text-gray-800 mb-3">🔄 Reintentos</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Intentos máximos</label>
                        <input
                          {...register('settings.retryAttempts', { min: 1, max: 10 })}
                          type="number"
                          className="input-field text-sm"
                          placeholder="3"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Selector a esperar</label>
                        <input
                          {...register('settings.waitForSelector')}
                          type="text"
                          className="input-field text-sm"
                          placeholder=".content, #main"
                        />
                        <p className="text-xs text-gray-500 mt-1">CSS selector opcional</p>
                      </div>
                    </div>
                  </div>

                  {/* Opciones adicionales */}
                  <div className="bg-blue-50 rounded-xl p-4">
                    <h3 className="text-md font-semibold text-gray-800 mb-3">🛠️ Opciones Adicionales</h3>
                    <div className="space-y-3">
                      <label className="flex items-center space-x-2">
                        <input 
                          {...register('settings.screenshot')} 
                          type="checkbox" 
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                        />
                        <PhotoIcon className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-700">Tomar screenshot de la página</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input 
                          {...register('settings.respectRobotsTxt')} 
                          type="checkbox" 
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                        />
                        <span className="text-sm text-gray-700">Respetar robots.txt</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input 
                          {...register('settings.waitForNetworkIdle')} 
                          type="checkbox" 
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                        />
                        <span className="text-sm text-gray-700">Esperar red inactiva</span>
                      </label>
                    </div>
                    <div className="mt-4">
                      <label className="block text-xs font-medium text-gray-600 mb-1">User Agent personalizado</label>
                      <input
                        {...register('settings.userAgent')}
                        type="text"
                        className="input-field text-sm"
                        placeholder="Dejar vacío para usar por defecto"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Notificaciones */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <BellIcon className="h-5 w-5 mr-2 text-green-500" />
                    Notificaciones
                  </h2>
                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                      <label className="flex items-center space-x-3">
                        <input 
                          {...register('notifications.email')} 
                          type="checkbox" 
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded" 
                        />
                        <div>
                          <span className="text-sm font-medium text-gray-900">Notificaciones por Email</span>
                          <p className="text-xs text-gray-600">Recibe un email cuando el job se complete o falle</p>
                        </div>
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL (Opcional)</label>
                      <input 
                        {...register('notifications.webhook')} 
                        type="url" 
                        className="input-field" 
                        placeholder="https://tu-webhook.com/endpoint" 
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        Enviaremos una petición POST con los resultados del job a esta URL
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex items-center justify-between bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <button 
            type="button" 
            onClick={() => navigate('/jobs')} 
            className="text-gray-600 hover:text-gray-800 font-medium px-6 py-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            disabled={isSubmitting} 
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-8 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center shadow-lg disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="small" className="mr-2" /> 
                Creando Job...
              </>
            ) : (
              <>
                <SparklesIcon className="h-5 w-5 mr-2" />
                Crear Job
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateJob;
