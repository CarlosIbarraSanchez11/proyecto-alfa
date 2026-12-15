function fn() {
  // Sobrescribible: mvn test -Dkarate.baseUrl=http://host:puerto
  var baseUrl = karate.properties['karate.baseUrl'] || 'http://localhost:8080';
  karate.configure('connectTimeout', 5000);
  karate.configure('readTimeout', 10000);
  return { baseUrl: baseUrl };
}
