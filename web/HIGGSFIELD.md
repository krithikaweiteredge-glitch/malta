# Making the altar page move for real, with Higgsfield

The altar page (`altar.html`) moves a camera through real wedding photographs. To turn each photograph into
real footage, with flowers stirring in the breeze, light on the water and guests moving:

1. In Higgsfield, open **Create → Video** (image to video) and upload the photograph named below as the start frame.
2. Choose the **camera motion preset** named below, paste the prompt, and pick 5 s, 16:9, the highest resolution.
3. Download the MP4 and save it in `web/public/assets/video/` under the file name given.
4. In `web/src/content.ts`, put that path in the scene's `video: ''` field, for example
   `video: 'assets/video/altar-01-sea.mp4'`. The page plays the clip in place of the photo. Nothing else changes.

Keep every prompt **realistic**: real flowers, real light, a natural camera. No fantasy effects.

| Scene | Start frame (`web/public/assets/img/`) | Camera preset | Save as |
|---|---|---|---|
| 01 The altar by the sea | `p27_021.jpg` | Dolly In | `altar-01-sea.mp4` |
| 02 The walk | `p10_006.jpg` | Push In / Handheld | `altar-02-walk.mp4` |
| 03 Every stem | `p13_008.jpg` | Truck Left (slide) or Focus Change | `altar-03-stems.mp4` |
| 04 Under the moon | `p26_020.jpg` | Crane Down | `altar-04-moon.mp4` |

Preset names change from time to time. If one is missing, pick the closest move.

## Prompts

**01, The altar by the sea**
> Photorealistic wedding film shot. A slow, steady dolly in towards a white floral mandap on a seafront terrace in Malta. Real white roses and hydrangeas move slightly in a light sea breeze, the Mediterranean sparkles in the sun, the palm leaves sway. Natural daylight, shallow depth of field, cinematic 35mm, no people.

**02, The walk**
> Photorealistic wedding film shot. A handheld camera follows the couple slowly down the aisle under a canopy of real pastel flowers. Guests smile and take photos on their phones, and a few rose petals drift down. Warm natural light, gentle motion blur, documentary wedding style, 28mm.

**03, Every stem**
> Photorealistic close-up. The camera slides slowly sideways past tall glass vases of coral roses, carnations, white flowers and calla lilies on a terrace table. The focus shifts from the front flowers to the white mandap behind. Golden afternoon light, 85mm macro, real petals moving slightly in the breeze.

**04, Under the moon**
> Photorealistic night wedding shot in Malta. The camera cranes slowly down past two illuminated floral mandaps under a full moon by the sea. The fairy lights twinkle softly, the flowers glow warm and thin clouds drift past the moon. Cinematic, low light, 24mm, rich blacks.

## Your own photographs

Better source photographs give better clips. The site's photographs are about 960 px wide, so clips made from them
come out soft. Use the original full-size photographs where you can, such as the Valletta harbour ceremony with
the white chairs and the flower arch. To add a photograph as a scene, save it in `web/public/assets/img/` and copy
one of the entries in `ALTAR` in `web/src/content.ts`.

## The closing film

`ALTAR_FILM` in `content.ts` sets the film at the end of the page. A longer Higgsfield clip of the whole setup, or
several clips joined in an editor, can go there. While it is empty, the page shows the wedding film.
