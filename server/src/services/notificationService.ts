import nodemailer from 'nodemailer';
import { IScrapingJob } from '../models/ScrapingJob';

class NotificationService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    // Solo crear transporter si las variables de email están configuradas
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: false,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      console.log('📧 Servicio de email configurado');
    } else {
      console.log('📧 Email no configurado - las notificaciones se mostrarán solo en consola');
    }
  }

  async sendJobCompletedEmail(job: IScrapingJob, result: any) {
    try {
      // Si no hay transporter configurado, solo mostrar en consola
      if (!this.transporter) {
        console.log(`📧 [NOTIFICACIÓN] Job completado: ${job.name}`);
        console.log(`   URL: ${job.url}`);
        console.log(`   Tiempo: ${result.executionTime}ms`);
        console.log(`   Datos extraídos: ${Object.keys(result.data).length} campos`);
        return;
      }

      const user = await job.populate('userId');
      
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: (user.userId as any).email,
        subject: `✅ Scraping completado: ${job.name}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #10b981;">Scraping Completado</h2>
            <p><strong>Job:</strong> ${job.name}</p>
            <p><strong>URL:</strong> ${job.url}</p>
            <p><strong>Tiempo de ejecución:</strong> ${result.executionTime}ms</p>
            <p><strong>Timestamp:</strong> ${new Date(result.timestamp).toLocaleString()}</p>
            
            <h3>Datos extraídos:</h3>
            <pre style="background: #f3f4f6; padding: 15px; border-radius: 5px; overflow-x: auto;">
${JSON.stringify(result.data, null, 2)}
            </pre>
            
            <p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
              Este email fue enviado automáticamente por el servicio de Web Scraping.
            </p>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`📧 Email enviado para job: ${job.name}`);
    } catch (error) {
      console.error('❌ Error enviando email:', error);
    }
  }

  async sendJobFailedEmail(job: IScrapingJob, error: any) {
    try {
      // Si no hay transporter configurado, solo mostrar en consola
      if (!this.transporter) {
        console.log(`📧 [ERROR] Job falló: ${job.name}`);
        console.log(`   URL: ${job.url}`);
        console.log(`   Error: ${error.message || error}`);
        return;
      }

      const user = await job.populate('userId');
      
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: (user.userId as any).email,
        subject: `❌ Error en scraping: ${job.name}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #ef4444;">Error en Scraping</h2>
            <p><strong>Job:</strong> ${job.name}</p>
            <p><strong>URL:</strong> ${job.url}</p>
            <p><strong>Error:</strong> ${error.message || error}</p>
            <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
            
            <p style="margin-top: 20px;">
              Por favor, revisa la configuración del job y vuelve a intentarlo.
            </p>
            
            <p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
              Este email fue enviado automáticamente por el servicio de Web Scraping.
            </p>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`📧 Email de error enviado para job: ${job.name}`);
    } catch (emailError) {
      console.error('❌ Error enviando email de error:', emailError);
    }
  }

  async testEmailConnection(): Promise<boolean> {
    try {
      if (!this.transporter) {
        console.log('📧 Email no configurado');
        return false;
      }
      
      await this.transporter.verify();
      console.log('✅ Conexión de email verificada');
      return true;
    } catch (error) {
      console.error('❌ Error en conexión de email:', error);
      return false;
    }
  }
}

export const notificationService = new NotificationService();