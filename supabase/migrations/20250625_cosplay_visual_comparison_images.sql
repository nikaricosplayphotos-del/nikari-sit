alter table public.cosplay_visual_comparisons
  add column if not exists images jsonb not null default '[]'::jsonb;

update public.cosplay_visual_comparisons
set images = (
  case
    when original_image_url is not null and comparison_image_url is not null then
      jsonb_build_array(
        jsonb_build_object('id', 'original', 'url', original_image_url, 'label', 'Referência original'),
        jsonb_build_object('id', 'comparison', 'url', comparison_image_url, 'label', 'Versão comparada')
      )
    when original_image_url is not null then
      jsonb_build_array(
        jsonb_build_object('id', 'original', 'url', original_image_url, 'label', 'Referência original')
      )
    when comparison_image_url is not null then
      jsonb_build_array(
        jsonb_build_object('id', 'comparison', 'url', comparison_image_url, 'label', 'Versão comparada')
      )
    else '[]'::jsonb
  end
)
where images = '[]'::jsonb
  and (original_image_url is not null or comparison_image_url is not null);
