<?php

declare(strict_types=1);

use App\Models\User;
use Database\Seeders\DatabaseSeeder;

beforeEach(function (): void {
    $this->seed(DatabaseSeeder::class);
});

test('health endpoint returns healthy status and server time', function (): void {
    $response = $this->getJson('/api/v1/health');

    $response->assertOk()
        ->assertJsonPath('data.status', 'healthy')
        ->assertJsonPath('data.database', 'connected');
});

test('staff can login with valid credentials and invalid password is rejected', function (): void {
    $this->post('/login', [
        'email' => 'guru@cbt-demo.sch.id',
        'password' => 'salah-banget',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();

    $this->post('/login', [
        'email' => 'guru@cbt-demo.sch.id',
        'password' => 'password123',
    ])->assertRedirect('/dashboard');

    $this->assertAuthenticated();
});

test('student can login with valid NIS and active exam access code', function (): void {
    $this->post('/student/login', [
        'nis' => '2026001',
        'access_code' => 'UJIAN1',
    ])->assertRedirect('/student');

    $this->assertAuthenticated();
    $this->get('/student')->assertOk();
});

test('student cannot login with wrong access code', function (): void {
    $this->post('/student/login', [
        'nis' => '2026001',
        'access_code' => 'SALAH9',
    ])->assertSessionHasErrors('nis');

    $this->assertGuest();
});

test('role based access control blocks unauthorized routes', function (): void {
    $teacher = User::query()->where('email', 'guru@cbt-demo.sch.id')->firstOrFail();
    $proctor = User::query()->where('email', 'pengawas@cbt-demo.sch.id')->firstOrFail();
    $principal = User::query()->where('email', 'kepsek@cbt-demo.sch.id')->firstOrFail();

    $this->actingAs($teacher)->get('/admin/audit-logs')->assertForbidden();
    $this->actingAs($teacher)->get('/admin/students')->assertForbidden();
    $this->actingAs($proctor)->get('/questions')->assertForbidden();
    $this->actingAs($principal)->get('/questions')->assertForbidden();
    $this->actingAs($principal)->get('/reports')->assertOk();
});
