Feature: API REST de Streaming (autenticación y clientes)

  Background:
    * url baseUrl

  Scenario: Login fallido con clave incorrecta devuelve error de autenticación
    Given path 'api', 'auth', 'login'
    And request { username: 'admin', password: 'clave_mala' }
    When method post
    # AuthController -> GlobalExceptionHandler responde 401 ante BadCredentialsException
    Then match [401, 403] contains responseStatus
    And match response.token == '#notpresent'

  Scenario: Login exitoso devuelve un token JWT
    Given path 'api', 'auth', 'login'
    And request { username: 'admin', password: 'admin123' }
    When method post
    Then status 200
    * def authToken = response.token
    * match authToken == '#string'
    * match authToken == '#regex [\\w-]+\\.[\\w-]+\\.[\\w-]+'
    And match response ==
      """
      { token: '#string', username: 'admin', fullName: '#string', role: '#string' }
      """

  Scenario: Flujo CRUD de cliente autenticado (crear, listar, eliminar)
    # --- Login ---
    Given path 'api', 'auth', 'login'
    And request { username: 'admin', password: 'admin123' }
    When method post
    Then status 200
    * def authToken = response.token

    # --- Datos únicos para no chocar en MySQL ---
    * def stamp = java.lang.System.currentTimeMillis()
    * def name = 'Cliente Karate ' + stamp
    * def phone = '51' + ('' + stamp).substring(4)
    * def email = 'karate.' + stamp + '@test.com'

    # --- Crear (POST /api/clients -> 201) ---
    Given path 'api', 'clients'
    And header Authorization = 'Bearer ' + authToken
    And request { name: '#(name)', phone: '#(phone)', email: '#(email)', notes: 'Creado por Karate' }
    When method post
    Then match [200, 201] contains responseStatus
    And match response ==
      """
      {
        id: '#number',
        name: '#(name)',
        phone: '#(phone)',
        email: '#(email)',
        notes: 'Creado por Karate',
        activeSubscriptionsCount: '#number',
        createdAt: '#string'
      }
      """
    * def clientId = response.id

    # --- Consultar (GET /api/clients) y confirmar que aparece ---
    Given path 'api', 'clients'
    And header Authorization = 'Bearer ' + authToken
    When method get
    Then status 200
    * def found = karate.filter(response, function(c){ return c.id == clientId })
    * match found == '#[1]'
    * match found[0].name == name

    # --- Limpieza (DELETE /api/clients/{id} -> 204) ---
    Given path 'api', 'clients', clientId
    And header Authorization = 'Bearer ' + authToken
    When method delete
    Then status 204

  Scenario: Validación de contrato JSON con regex y ciclo CRUD completo (Create, Read, Update, Delete)
    # --- Login ---
    Given path 'api', 'auth', 'login'
    And request { username: 'admin', password: 'admin123' }
    When method post
    Then status 200
    * def authToken = response.token

    # --- Datos únicos: teléfono '519' + 8 dígitos = 11 dígitos ---
    * def stamp = java.lang.System.currentTimeMillis()
    * def name = 'Contrato Karate ' + stamp
    * def phone = '519' + ('' + stamp).substring(5)
    * def email = 'contrato.' + stamp + '@test.com'

    # --- CREATE ---
    Given path 'api', 'clients'
    And header Authorization = 'Bearer ' + authToken
    And request { name: '#(name)', phone: '#(phone)', email: '#(email)', notes: 'Contrato CRUD' }
    When method post
    Then match [200, 201] contains responseStatus
    And match response ==
      """
      {
        id: '#number',
        name: '#string',
        phone: '#regex ^519\\d{8}$',
        email: '#regex ^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$',
        notes: '#string',
        activeSubscriptionsCount: '#number',
        createdAt: '#string'
      }
      """
    * match response.name == name
    * def clientId = response.id

    # --- READ (GET /api/clients; el controlador no expone GET /{id}) ---
    Given path 'api', 'clients'
    And header Authorization = 'Bearer ' + authToken
    When method get
    Then status 200
    * def found = karate.filter(response, function(c){ return c.id == clientId })
    * match found == '#[1]'
    * match found[0].phone == phone

    # --- UPDATE (PUT /api/clients/{id}: ClientRequest = name, phone, email, notes) ---
    * def newName = 'Contrato Karate Editado ' + stamp
    * def newPhone = '519' + ('' + (stamp + 1)).substring(5)
    Given path 'api', 'clients', clientId
    And header Authorization = 'Bearer ' + authToken
    And request { name: '#(newName)', phone: '#(newPhone)', email: '#(email)', notes: 'Contrato CRUD editado' }
    When method put
    Then status 200
    And match response ==
      """
      {
        id: '#(clientId)',
        name: '#(newName)',
        phone: '#regex ^519\\d{8}$',
        email: '#regex ^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$',
        notes: 'Contrato CRUD editado',
        activeSubscriptionsCount: '#number',
        createdAt: '#string'
      }
      """
    * match response.phone == newPhone

    # --- DELETE ---
    Given path 'api', 'clients', clientId
    And header Authorization = 'Bearer ' + authToken
    When method delete
    Then match [200, 204] contains responseStatus

    # --- Verificación de limpieza ---
    Given path 'api', 'clients'
    And header Authorization = 'Bearer ' + authToken
    When method get
    Then status 200
    * def remaining = karate.filter(response, function(c){ return c.id == clientId })
    * match remaining == '#[0]'

  # ===================== Casos negativos y borde =====================

  Scenario: Acceso no autorizado sin token JWT es rechazado
    Given path 'api', 'clients'
    When method get
    Then match [401, 403] contains responseStatus

  Scenario: Token JWT inválido o manipulado es rechazado
    Given path 'api', 'clients'
    And header Authorization = 'Bearer token.falso.invalido'
    When method get
    Then match [401, 403] contains responseStatus

  Scenario: Crear cliente sin el campo obligatorio name devuelve 400 y no persiste
    Given path 'api', 'auth', 'login'
    And request { username: 'admin', password: 'admin123' }
    When method post
    Then status 200
    * def authToken = response.token
    * def stamp = java.lang.System.currentTimeMillis()
    * def phone = 'invalido-' + stamp

    # ClientRequest.name es @NotBlank y el controlador usa @Valid
    Given path 'api', 'clients'
    And header Authorization = 'Bearer ' + authToken
    And request { phone: '#(phone)', notes: 'No debe persistirse' }
    When method post
    Then status 400
    And match response.status == 400
    And match response.details == { name: 'El nombre del cliente es obligatorio' }

    # Confirmar que no se creó el registro
    Given path 'api', 'clients'
    And header Authorization = 'Bearer ' + authToken
    When method get
    Then status 200
    * def created = karate.filter(response, function(c){ return c.phone == phone })
    * match created == '#[0]'

  Scenario: Eliminar un cliente inexistente devuelve 404
    Given path 'api', 'auth', 'login'
    And request { username: 'admin', password: 'admin123' }
    When method post
    Then status 200
    * def authToken = response.token

    # ClientController no expone GET /{id}; DELETE lanza ResourceNotFoundException -> 404
    Given path 'api', 'clients', 99999999
    And header Authorization = 'Bearer ' + authToken
    When method delete
    Then status 404
    And match response ==
      """
      {
        status: 404,
        error: 'Not Found',
        message: 'Cliente no encontrado: 99999999',
        timestamp: '#string',
        details: '##null'
      }
      """
