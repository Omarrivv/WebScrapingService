// Script simple para probar la conexión
const axios = require('axios');

async function testConnection() {
  try {
    console.log('🔍 Probando conexión al backend...');
    
    // Probar health check
    const healthResponse = await axios.get('http://localhost:5000/health');
    console.log('✅ Backend funcionando:', healthResponse.data);
    
    // Probar frontend
    const frontendResponse = await axios.get('http://localhost:3000');
    console.log('✅ Frontend funcionando - Status:', frontendResponse.status);
    
    console.log('\n🎉 ¡Todo está funcionando correctamente!');
    console.log('📱 Frontend: http://localhost:3000');
    console.log('🔧 Backend: http://localhost:5000');
    
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Servidor no está corriendo');
      console.log('💡 Ejecuta: npm run dev');
    } else {
      console.log('❌ Error:', error.message);
    }
  }
}

testConnection();