<?php

namespace Tests\Feature;

use App\Models\Event;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EventApiTest extends TestCase
{
    use RefreshDatabase;

    private function validEvent(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Feria de tecnología',
            'description' => 'Evento ficticio de práctica',
            'starts_at' => '2026-12-20T09:00:00Z',
            'venue' => 'Aula de prueba',
            'capacity' => 50,
            'status' => 'published',
        ], $overrides);
    }

    public function test_index_returns_empty_collection_then_created_events(): void
    {
        $this->getJson('/api/events')->assertOk()->assertJsonPath('data', []);
        Event::create($this->validEvent());
        $this->getJson('/api/events')->assertOk()->assertJsonPath('data.0.title', 'Feria de tecnología');
    }

    public function test_show_returns_event_and_unknown_id_is_404(): void
    {
        $event = Event::create($this->validEvent());
        $this->getJson('/api/events/'.$event->id)->assertOk()->assertJsonPath('data.venue', 'Aula de prueba');
        $this->getJson('/api/events/99999')->assertNotFound();
    }

    public function test_store_validates_and_creates_event(): void
    {
        $this->postJson('/api/events', $this->validEvent())
            ->assertCreated()->assertJsonPath('data.title', 'Feria de tecnología');
        $this->assertDatabaseCount('events', 1);
        $this->postJson('/api/events', ['title' => 'x'])->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'description', 'starts_at', 'venue', 'capacity', 'status']);
    }

    public function test_update_modifies_event_validates_422_and_handles_404(): void
    {
        $event = Event::create($this->validEvent());

        $this->putJson('/api/events/'.$event->id, [
            'title' => 'Feria de robótica',
            'capacity' => 80,
        ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Feria de robótica')
            ->assertJsonPath('data.capacity', 80);

        $this->assertDatabaseHas('events', [
            'id' => $event->id,
            'title' => 'Feria de robótica',
            'capacity' => 80,
        ]);

        $this->patchJson('/api/events/'.$event->id, [
            'title' => 'ab',
            'capacity' => 0,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'capacity']);

        $this->putJson('/api/events/99999', [
            'title' => 'No existe',
        ])->assertNotFound();
    }

    public function test_destroy_deletes_event_and_handles_404(): void
    {
        $event = Event::create($this->validEvent());

        $this->deleteJson('/api/events/'.$event->id)
            ->assertOk();

        $this->assertDatabaseMissing('events', [
            'id' => $event->id,
        ]);

        $this->deleteJson('/api/events/99999')
            ->assertNotFound();
    }
}