<?php
use OpenApi\Attributes as OA;
class AuthPaths {
    #[OA\Post(
        path: '/auth/register', tags: ['auth'], summary: 'Register a new account (always role user) and receive a token', security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/RegisterInput')),
        responses: [
            new OA\Response(response: 201, description: 'Registered and logged in', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data or email already used', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 500, description: 'Unexpected server error', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function register() {}

    #[OA\Post(
        path: '/auth/login', tags: ['auth'], summary: 'Log in and receive a JWT token', security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/LoginInput')),
        responses: [
            new OA\Response(response: 200, description: 'Logged in', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Missing email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Invalid email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error', example: ['status' => 401, 'error' => 'Invalid email or password.'])),
            new OA\Response(response: 500, description: 'Unexpected server error', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function login() {}

    #[OA\Get(
        path: '/auth/me', tags: ['auth'], summary: 'The logged-in user (from the token)',
        responses: [
            new OA\Response(response: 200, description: 'The logged-in user', content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error', example: ['status' => 401, 'error' => 'Missing authentication token.'])),
            new OA\Response(response: 500, description: 'Unexpected server error', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function me() {}

    #[OA\Put(
        path: '/auth/me', tags: ['auth'], summary: 'Update your own name, email or password',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/MeUpdate')),
        responses: [
            new OA\Response(response: 200, description: 'Updated user and a fresh token', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data or wrong current password', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 500, description: 'Unexpected server error', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function updateMe() {}

    #[OA\Patch(
        path: '/auth/me', tags: ['auth'], summary: 'Partially update your own account',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/MeUpdate')),
        responses: [
            new OA\Response(response: 200, description: 'Updated user and a fresh token', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data or wrong current password', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 500, description: 'Unexpected server error', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function patchMe() {}
}
