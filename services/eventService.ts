import { createPublicReadClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { Event, EventStatus, EventType } from "@/lib/types";

const EVENT_SELECT = "id,name,cover_image,type,status,event_date,created_at";
const EVENT_COUNT_BATCH = 1000;

async function getEventPhotoCounts(
  supabase: Awaited<ReturnType<typeof createPublicReadClient>>,
  eventIds: string[]
) {
  const counts = new Map<string, number>();

  for (const eventId of eventIds) {
    counts.set(eventId, 0);
  }

  if (!eventIds.length) {
    return counts;
  }

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("photos")
      .select("event_id")
      .in("event_id", eventIds)
      .range(offset, offset + EVENT_COUNT_BATCH - 1);

    if (error) {
      throw new Error(error.message);
    }

    const batch = data ?? [];

    if (!batch.length) {
      break;
    }

    for (const row of batch) {
      if (!row.event_id) {
        continue;
      }

      counts.set(row.event_id, (counts.get(row.event_id) ?? 0) + 1);
    }

    offset += batch.length;

    if (batch.length < EVENT_COUNT_BATCH) {
      break;
    }
  }

  return counts;
}

export async function getEvents(type?: EventType) {
  const supabase = await createPublicReadClient();
  let query = supabase.from("events").select(EVENT_SELECT).order("created_at", {
    ascending: false
  });

  if (type) {
    query = query.eq("type", type);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const events = (data ?? []) as Event[];

  if (!events.length) {
    return [];
  }

  const counts = await getEventPhotoCounts(supabase, events.map((event) => event.id));

  return events.map((event) => ({
    ...event,
    photo_count: counts.get(event.id) ?? 0
  }));
}

export async function getEventById(id: string) {
  const supabase = await createPublicReadClient();
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("id", id)
    .single();

  if (error) {
    return null;
  }

  return data as Event;
}

export async function createEvent(input: {
  name: string;
  coverImage?: string;
  type: EventType;
  status: EventStatus;
  eventDate?: string;
}) {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("events")
    .insert({
      name: input.name,
      cover_image: input.coverImage || null,
      type: input.type,
      status: input.status,
      event_date: input.eventDate || null
    })
    .select(EVENT_SELECT)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Event;
}

export async function updateEventStatus(id: string, status: EventStatus) {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("events")
    .update({ status })
    .eq("id", id)
    .select(EVENT_SELECT)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Event;
}

export async function updateEventDetails(
  id: string,
  input: {
    name?: string;
    eventDate?: string | null;
    coverImage?: string | null;
  }
) {
  const updates: {
    name?: string;
    event_date?: string | null;
    cover_image?: string | null;
  } = {};

  if (input.name !== undefined) {
    updates.name = input.name;
  }

  if (input.eventDate !== undefined) {
    updates.event_date = input.eventDate || null;
  }

  if (input.coverImage !== undefined) {
    updates.cover_image = input.coverImage || null;
  }

  if (!Object.keys(updates).length) {
    throw new Error("Nenhuma alteração informada.");
  }

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.from("events").update(updates).eq("id", id).select(EVENT_SELECT).single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Event;
}

export async function updateEventCoverFromPhoto(eventId: string, coverImageUrl: string) {
  const supabase = createServiceRoleClient();
  const { data: photo, error: photoError } = await supabase
    .from("photos")
    .select("id")
    .eq("event_id", eventId)
    .eq("url", coverImageUrl)
    .maybeSingle();

  if (photoError) {
    throw new Error(photoError.message);
  }

  if (!photo) {
    throw new Error("Esta foto não pertence ao álbum.");
  }

  return updateEventDetails(eventId, { coverImage: coverImageUrl });
}

export async function deleteEvent(id: string) {
  const supabase = createServiceRoleClient();
  const { error } = await supabase.from("events").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}
