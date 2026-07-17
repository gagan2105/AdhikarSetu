const swaggerJSDoc = require('swagger-jsdoc');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'AdhikarSetu API Platform',
    version: '1.0.0',
    description: 'Backend routing specifications for regional-language scheme discovery, fact extraction, eligibility matching, and rejection letter explanation.',
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local development server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Provide your JWT access token or Guest access token here.',
      },
    },
    schemas: {
      ApiResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          message: { type: 'string' },
          data: { type: 'object' },
        },
      },
      ApiError: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          errors: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
};

const options = {
  swaggerDefinition,
  apis: [], // We list endpoints directly or leave it dynamic. Since we're using static generation, we don't need external JS doc dependencies
};

const swaggerSpec = swaggerJSDoc(options);

// Define static path endpoints so Swagger renders properly out of the box
swaggerSpec.paths = {
  '/api/auth/register': {
    post: {
      tags: ['Authentication'],
      summary: 'Register a new citizen account',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                phone: { type: 'string' },
                email: { type: 'string' },
                password: { type: 'string' },
              },
              required: ['name', 'password'],
            },
          },
        },
      },
      responses: {
        201: { description: 'Registration successful' },
        400: { description: 'Validation or parameter errors' },
      },
    },
  },
  '/api/auth/login': {
    post: {
      tags: ['Authentication'],
      summary: 'Log in as a registered citizen',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                phone: { type: 'string' },
                email: { type: 'string' },
                password: { type: 'string' },
              },
              required: ['password'],
            },
          },
        },
      },
      responses: {
        200: { description: 'Login successful' },
        401: { description: 'Invalid credentials' },
      },
    },
  },
  '/api/auth/guest': {
    post: {
      tags: ['Authentication'],
      summary: 'Create a temporary guest session token',
      responses: {
        200: { description: 'Guest session created' },
      },
    },
  },
  '/api/schemes': {
    get: {
      tags: ['Schemes'],
      summary: 'List available welfare schemes (paginated)',
      parameters: [
        { name: 'category', in: 'query', schema: { type: 'string' } },
        { name: 'state', in: 'query', schema: { type: 'string' } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
      ],
      responses: {
        200: { description: 'Schemes retrieved' },
      },
    },
  },
  '/api/eligibility/query': {
    post: {
      tags: ['Eligibility AI'],
      summary: 'Submit natural language profile description, extract facts, match schemes, and log query',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                rawInputText: { type: 'string', example: 'I am a 60 year old widow in Bihar with income Rs 80000' },
                inputLanguage: { type: 'string', example: 'hi-IN' },
              },
              required: ['rawInputText'],
            },
          },
        },
      },
      responses: {
        200: { description: 'Evaluation complete and stored' },
      },
    },
  },
  '/api/rejections/explain': {
    post: {
      tags: ['Rejection Notice AI'],
      summary: 'Upload rejection notice photo or copy paste notice text, explain denial reason, and draft appeal letter',
      security: [{ bearerAuth: [] }],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                originalText: { type: 'string' },
              },
            },
          },
          'multipart/form-data': {
            schema: {
              type: 'object',
              properties: {
                file: { type: 'string', format: 'binary' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Notice analyzed and appeal letter drafted' },
      },
    },
  },
};

module.exports = swaggerSpec;
