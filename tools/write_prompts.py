"""Writes docs/image-prompts.md from the list below. Run: python3 tools/write_prompts.py"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PH = {int(n): (slug, label, a, b) for n, slug, label, a, b in re.findall(r"\[(\d+), '([^']+)', '([^']+)', '(#[0-9a-f]{6})', '(#[0-9a-f]{6})'\]", (ROOT / 'js/photos.js').read_text())}

# Places that more than one photo shows. Repeated word for word so the generator keeps them the same.
LONG = ("the Long Room, an open-plan newsroom on the first floor of a 19th-century red-brick bonded warehouse on Bristol's harbourside: "
        "whitewashed brick walls with patches of old red brick showing through the paint, a single row of slim black cast-iron columns down the length of the room, "
        "heavy dark timber ceiling beams, tall round-arched windows with small iron-framed panes along the left-hand wall, worn wide oak floorboards, "
        "plain steel-legged desks with black anglepoise lamps, and a glass-walled office at the far end")
STUDIO = ("Studio North, a blacked-out film studio in one brick bay of the same Bristol warehouse: brick walls painted matt black with the brick texture still visible, "
          "a dark grey painted concrete floor with scuffs and gaffer-tape marks, a black steel lighting grid hung from the old timber roof trusses, "
          "one black cast-iron column standing left of centre, and a small lit control-room window high in the far wall")
VAULT = ("the Vault, the warehouse's barrel-vaulted brick cellar turned into an archive: low curved brick ceilings in a row of arches, "
         "grey steel rolling archive shelving on floor rails with three-spoke crank handles on the end panels, plain grey cardboard archive boxes with blank fronts, "
         "a sealed grey floor, and cool LED strip lights fixed along the crown of each arch")
LISTEN = ("the Listening Room, a small treated audio room in the same warehouse: walls covered in charcoal fabric acoustic panels with a few timber slat diffusers, "
          "one small deep-set arched window, a compact mixing desk on a scrubbed timber bench, two studio monitor speakers on black stands, four mismatched wooden chairs and one warm brass desk lamp")
NEWLYN = "Newlyn, a working fishing harbour in west Cornwall: granite harbour walls, slate-grey sea, stacked fish boxes, rust-streaked steel trawlers and beam trawlers"

HERO = ("CROPS: this photo fills full-screen headers. On wide desktop screens only about the middle half to two thirds of the height survives; on phones only about the middle quarter of the width survives. "
        "It is also cut to 4:5 portrait cards that keep the middle 43% of the width. Keep the main subject compact, inside the middle half of the frame and a little left or right of centre, "
        "with its most telling detail inside the middle quarter of the width. A headline and a dark gradient sit over the lower third, so nothing essential goes in the bottom quarter.")
CARD = ("CROPS: this photo is cut to 4:5 portrait tiles that keep only about the middle 43% of the width, and to 4:3 and 16:10 frames that keep nearly the full width. "
        "Keep the main subject inside the middle half of the frame, a little off centre, with its key detail in the middle 40% of the width and nothing essential near the edges.")
WIDE = ("CROPS: this photo is shown in 16:9, 16:10 and 3:2 frames that keep about the middle 80% of the width and the middle two thirds of the height. "
        "Keep the subject inside the middle half of the frame, a little off centre, and nothing essential in the top or bottom sixth.")
PILL = ("It also appears as a tiny inline picture inside the headline \"{h}\": a wide band about 2:1, roughly 60 pixels wide on screen, that keeps the middle 80% of the width and only the middle 58% of the height. "
        "So build the picture around one bold, simple, high-contrast shape that fills the middle horizontal band and still reads at thumbnail size. No people in this photo.")
PAIR = ("The site lays this photo exactly over photo {m} and wipes between the two with a slider, so the camera position, camera height, lens, angle and framing must match photo {m} exactly: "
        "use photo {m} as the reference image, same tripod spot, and change only what the scene describes.")

STYLE = ("STYLE: documentary editorial photography, as if taken by a staff photographer for a serious British newspaper on a full-frame camera with a 35mm or 50mm prime lens, "
         "available light only, no flash. Muted, slightly cool colour leaning to slate, soot, wet stone and newsprint grey; warm tungsten only where a real lamp is in the scene. "
         "Moderate contrast with deep shadows that still hold detail, fine natural grain like ISO 1600 film, accurate real-world textures: worn paint, dust, scuffs, damp, fingerprints, frayed edges. "
         "Small real-life imperfections are welcome: something slightly crooked, an untidy corner, uneven light. Believable as a real, unretouched photograph.")
EDGE = ("EDGE TO EDGE: the photograph fills the whole canvas to all four edges, with no border, frame, mat, white margin, rounded corners, drop shadow, letterbox bars, "
        "vignette box, watermark, logo, signature or text in any corner, and it is never a photo of a printed or framed picture.")
NOPEOPLE = "PEOPLE: no people anywhere in the frame, no hands, no reflections or silhouettes of people."
TEXTRULE = ("TEXT: no readable text anywhere. Any paper, screen, sign or label in the scene shows only soft grey lines or blank surfaces at a raking angle and shallow focus, "
            "so no letters, numbers, logos or brand names can be read.")
OUTPUT = ("OUTPUT: 3:2 landscape, 6000 x 4000 pixels (or the largest size the tool allows, at least 3072 x 2048), highest quality, sharp where in focus, no upscaling artefacts.")
AVOID = ("AVOID: any text, letters, numbers, signage wording, logos, watermarks, borders, frames, rounded corners, letterboxing, vignette, mirrored halves, centred subjects, "
         "matching pairs, tidy rows, one-point straight-on views, a catalogue-perfect or showroom look, CGI or 3D-render look, plastic or waxy skin and surfaces, over-smoothing, "
         "oversaturation, HDR halos, teal-and-orange grading, lens flare, light rays, haze added for drama, tilted verticals, warped straight lines, extra or melted objects, "
         "faces, people looking at the camera, blurred faces, AI artefacts.")

def people(desc):
    return (f"PEOPLE: {desc} Nobody faces the camera and no face is visible from any angle; people are seen from behind or from the side at a distance, "
            "candid and unposed, absorbed in what they are doing, in ordinary clothes. Never blur a face to hide it; turn the person away instead.")

# n, used on, crop text, same place, people text (None = no people), subject, composition, light, text rule needed
P = [
 (1, "Story \"The Harbour Contracts\": header (full screen), Stories index card (3:2), home Investigations track (4:5), next-story panel; evidence board exhibit C (4:5).", HERO, "", None,
  "A working dredging barge with a tall grab crane and a rust-streaked hull sits low on flat grey water in the Severn estuary off Avonmouth docks, Bristol. Behind it a low line of dock cranes, grain silos and wind turbines fades into flat cloud; brown estuary water, a mooring buoy and a slick of mud on the hull.",
  "COMPOSITION: shot from a low quayside angle about 40 degrees off the barge's side, so the hull runs diagonally away into the frame; the barge sits a little right of centre and the crane arm leans left, with uneven open water on the left and the far dockside cut off at the right edge.",
  "LIGHT: flat overcast late afternoon, soft grey light, a pale brighter band low in the sky, no sun.",
  "COLOUR: from about #4a5862 at the top to #121820 at the bottom: grey-blue sky, slate water, near-black hull.", True),
 (2, "Story \"Cold Water\": header (full screen), Stories index card, home Investigations track; Team card for Maggie Strand (4:5).", HERO, "", None,
  "The corner of a small rented bedroom in a 1930s terraced house in north Bristol: black mould spreading in a fan across a pale magnolia wall and up into the ceiling corner, peeling wallpaper seam, a damp tide line above the skirting board, a single unmade bed edge and a crumpled duvet just entering the frame, condensation beading on a white uPVC window.",
  "COMPOSITION: angled across the room towards the corner from slightly below eye level, the mould patch sitting just left of centre and climbing up out of the frame; the window is cut by the right edge and the bed corner pokes in at bottom left, slightly crooked.",
  "LIGHT: cold grey winter daylight from the window on the right, falling off into shadow on the left, damp sheen on the wall.",
  "COLOUR: from about #5c6460 at the top to #1b1e1c at the bottom: grey-green wall, sooty black mould, dim floor.", False),
 (3, "Story \"The Quiet Ward\": header (full screen), Stories index card, home Investigations track; Team card for Esther Bowen (4:5).", HERO, "", None,
  "A long care-home corridor at night: speckled vinyl floor, a wooden handrail along a pale wall, a row of closed bedroom doors with small wired-glass panels, a folded wheelchair parked against the wall, one ceiling light switched off. Far down the corridor a small green emergency exit sign with only the running-figure pictogram glows.",
  "COMPOSITION: taken from one side of the corridor, about 30 degrees off its axis, so the far end and the exit glow sit right of centre rather than on the vanishing point; the wheelchair is cut by the left edge and the doors repeat unevenly with one standing slightly ajar.",
  "LIGHT: night, dim, a cool fluorescent wash from one fitting halfway down, the green exit glow, deep shadow near the camera.",
  "COLOUR: from about #3e4a4f at the top to #0e1214 at the bottom: blue-grey walls, faint green glow, near-black floor.", True),
 (4, "Story \"Silt Line\": header (full screen), Stories index card, home Investigations track; Team card for Tobias Wren (4:5).", HERO, "", None,
  "Aerial drone photograph of the Severn estuary mudflats at low tide: wet grey-brown mud cut by branching tidal channels that shine like pewter, a set of fresh caterpillar-track scars and a dug trench leading towards a single small yellow excavator parked on the mud near the waterline.",
  "COMPOSITION: looking straight down but rotated so the main channel runs diagonally from top left to bottom right; the excavator and its tracks sit a little right of centre in the middle quarter of the width, the branching channels spread unevenly with more detail on the left.",
  "LIGHT: low winter sun behind thin cloud, so the wet channels catch a soft silver sheen and the mud ridges carry small shadows.",
  "COLOUR: from about #6b6a5c at the top to #22231e at the bottom: khaki mud, pewter water, one small muted yellow note.", False),
 (5, "Story \"Ghost Payroll\": header (full screen), Stories index card, home Investigations track; evidence board exhibit B (4:5).", HERO, "", None,
  "A council records room: a run of old grey four-drawer steel filing cabinets against a painted breeze-block wall, one drawer pulled fully open and crammed with buff folders whose tabs are blank and bent, a few folders lying on top, a fluorescent tube overhead, a dented corner and a strip of old masking tape on one cabinet.",
  "COMPOSITION: shot from a low three-quarter angle along the row so the cabinets recede to the right; the open drawer sits just left of centre and juts towards the camera, the row breaks unevenly with one cabinet slightly taller and out of line.",
  "LIGHT: one cold fluorescent tube from above, hard top light with grey shadow inside the open drawer.",
  "COLOUR: from about #55524a at the top to #1a1916 at the bottom: putty grey steel, buff folders, dark floor.", True),
 (6, "Story \"The Long Haul\": header (full screen), Stories index card, home Investigations track; Team card for Callum Doyle (4:5).", HERO, "", None,
  "A plain white articulated lorry cab with a grey curtain-sided trailer parked at a motorway services lorry park at night on the M5, cab curtains drawn, a single orange marker light on, wet tarmac with puddles, sodium and LED floodlights on tall poles, other trailers fading into drizzle.",
  "COMPOSITION: from a low angle at the front three-quarter of the cab, the cab sitting a little left of centre with the trailer running out of the right edge; a puddle in the foreground catches broken reflections, the other lorries stand at uneven distances.",
  "LIGHT: night, mixed orange sodium and cold white LED floodlight, drizzle, wet surfaces catching light.",
  "COLOUR: from about #4b4f55 at the top to #141518 at the bottom: blue-black sky, white cab, orange accents.", True),
 (7, "Film \"The Salt Ledger\": header (full screen), Tales index card (4:5), home feature section (full screen), home Tales hover preview (4:3), next-film panel, menu picture for Tales.", HERO, "Same place as 31, 32 and 33 (Newlyn).", None,
  f"Fishing boats tied up three deep against the granite wall of {NEWLYN}, in winter. Ropes, buoys and worn grey fenders, a stack of empty plastic fish boxes on the quay, a gull on a bollard, the town's slate roofs climbing the hill behind.",
  "COMPOSITION: from the quay edge about 45 degrees to the harbour wall, the nearest boat's wheelhouse a little right of centre and cut at the top by the frame, masts leaning at slightly different angles, the boats bunched unevenly with open water on the left.",
  "LIGHT: low winter sun breaking through a gap in heavy cloud, cold side light on the wheelhouses, the rest of the harbour in grey shadow.",
  "COLOUR: from about #506069 at the top to #141b20 at the bottom: grey-blue sky, slate water, dark hulls.", True),
 (8, "Film \"Nine Winters\": header (full screen), Tales index card (4:5), home Tales hover preview, next-film panel.", HERO, "", "One woman in her fifties in a dark wool coat and a knitted hat walks away from the camera along the road, carrying a cloth bag of folders.",
  "A narrow country road in the Yorkshire Dales outside Leeds after fresh snow: dry-stone walls on both sides, tyre tracks in the snow, a leaning telegraph pole, bare hawthorn trees, a grey hillside fading into falling snow.",
  "COMPOSITION: the road curves away to the left from a point right of the camera, so the woman walks a little right of centre and small in the frame, about a fifth of the frame height; the walls are uneven and one is partly collapsed.",
  "LIGHT: flat white winter light with light snow falling, low contrast, the woman's dark coat the darkest shape.",
  "COLOUR: from about #6d7377 at the top to #202426 at the bottom: pale grey sky, white-grey snow, dark walls.", False),
 (9, "Film \"Paper Coast\": header (full screen), Tales index card (4:5), home Tales hover preview, next-film panel.", HERO, "Same town as 37.", None,
  "A closed local newspaper office on a Somerset seafront street in Watchet: a narrow Victorian shopfront with peeling dark green paint, a faded sign board above the window with its painted lettering weathered completely away to a blank pale panel, old newspapers taped inside the glass turned yellow and face-in, a padlocked door, a gull dropping on the sill.",
  "COMPOSITION: from across the pavement at a sharp angle, so the shopfront runs away to the right; the door sits a little left of centre, the frame cut by a lamppost on the right edge and a bit of grey sea wall at the far left.",
  "LIGHT: grey wet coastal morning, soft light, wet pavement shine.",
  "COLOUR: from about #6a645a at the top to #1e1c19 at the bottom: faded green, sandy stone, dark wet ground.", True),
 (10, "Film \"The Lamplighters\": header (full screen), Tales index card (4:5), home Tales hover preview, next-film panel; Team card for Ruth Calloway; evidence board exhibit H.", HERO, f"Same place as 16 (the Long Room).", None,
  f"Night at the news desk in {LONG}. Close on one desk: a black anglepoise lamp throwing a pool of warm light over a spread of printed page proofs covered in red pen marks and a yellow highlighter stroke, a capped red pen, a mug ring, reading glasses folded on top.",
  "COMPOSITION: from standing height at the side of the desk, looking down at about 50 degrees, the lamp head entering from the top right and the pool of light a little left of centre; the proofs overlap unevenly and one page hangs over the desk edge.",
  "LIGHT: night, a single warm tungsten lamp, the rest of the room falling to near black with faint cold window light at the far left.",
  "COLOUR: from about #5a5247 at the top to #17140f at the bottom: warm lamplight, cream paper, red marks, deep shadow.", True),
 (11, "Service \"Documentary production\": service page picture (16:10), Services hover previews (4:3); Team card for Felix Marsh (4:5); Salt Ledger film strip (16:9).", CARD, "Same harbour as 7.", "One camera operator in a waterproof jacket and beanie, a shoulder-mounted cinema camera on the right shoulder, seen from behind and slightly to the side, filming out across the water.",
  f"The end of a stone pier at {NEWLYN}, a cold windy morning: a coil of rope, an iron ladder going down to the water, wet granite, a low lighthouse in the distance, choppy grey sea.",
  "COMPOSITION: from behind the operator at a low three-quarter angle, the operator standing a little left of centre and cut at the knees by the bottom edge; the pier edge runs diagonally to the right, the horizon slightly above the middle, nothing symmetrical.",
  "LIGHT: grey early morning with a brighter strip on the horizon, wind on the water, cold.",
  "COLOUR: from about #4f5b62 at the top to #12171a at the bottom: slate sky, grey-green sea, dark figure.", False),
 (12, "Service \"Fact-checking and verification\": service page picture, Services hover previews, menu picture for Services; evidence board exhibit A (4:5); Lamplighters film strip (16:9); Listening Room gallery (3:2).", CARD, "", None,
  "Close-up on a desk of a long printed interview transcript, pages stapled at the corner and fanned out, one line half covered by a fresh stroke of yellow highlighter, an uncapped yellow highlighter lying across the page, a pencil, a sticky note with nothing written on it.",
  "COMPOSITION: shot from low and close at a raking angle along the page so the lines of type run away from the camera and dissolve into soft focus; the highlighter tip sits a little right of centre, the pages overlap at uneven angles, one corner curled.",
  "LIGHT: soft window daylight from the left, slight warm desk lamp spill from the right.",
  "COLOUR: from about #6a6656 at the top to #201f1a at the bottom: warm grey paper, one strong highlighter yellow, dark desk.", True),
 (13, "Service \"Data desk\": service page picture, Services hover previews; Team card for Hannah Pike; evidence board exhibit G; Studio North gallery (3:2); home Dispatch newsletter card (16:10).", CARD, "", None,
  "Two monitors side by side on a cluttered desk in a dark room, both showing dense spreadsheet grids and a simple bar chart rendered as soft glowing blocks with no readable characters, a mechanical keyboard, a tangle of cables, a cold mug and a notebook in the screen glow.",
  "COMPOSITION: from behind and to the left of the desk at seated height, the screens angled away so they read as glowing panels, one monitor a little higher and turned more than the other, the pair sitting right of centre, the dark room taking the left third.",
  "LIGHT: only the blue-white glow of the screens, falling off quickly; the desk surface and keyboard edges picked out.",
  "COLOUR: from about #3f4a55 at the top to #0f1216 at the bottom: blue-grey glow, near-black room.", True),
 (14, "Service \"Archive licensing\": service page picture, Services hover previews; evidence board exhibit E; Vault gallery (3:2); home Dispatch newsletter card (16:10).", CARD, "Same place as 18 and 26 (the Vault).", None,
  f"Inside {VAULT}. Close view along one bay of shelving: grey archive boxes stacked two high, some pushed in, some pulled out a few centimetres, one lid lifted showing bundles of paper tied with cotton tape, a box on the floor.",
  "COMPOSITION: looking along the shelves at about 30 degrees so the boxes recede to the right; the lifted lid sits a little left of centre, the stacks are uneven and one box leans.",
  "LIGHT: cool LED strip light from above, soft falloff into the curve of the brick arch.",
  "COLOUR: from about #5b564c at the top to #1b1916 at the bottom: warm grey boxes, cool light, dark brick.", True),
 (15, "Service \"Training: Open Notebook\": service page picture, Services hover previews.", CARD, "Same place as 16 (the Long Room).", "Four or five adults of mixed ages sit along one side of a long timber table writing in notebooks, seen from behind; one leans back, one has a hand on a coffee cup.",
  f"A training session at the long scrubbed timber table in {LONG}. Open notebooks, a jug of water, glasses, printed handouts face down, a laptop closed.",
  "COMPOSITION: from behind and above one end of the table, the table running away diagonally to the right, the group bunched unevenly with a gap where one chair is empty and pushed back, everything a little left of centre.",
  "LIGHT: daylight from the tall arched windows on the left, soft and grey, a single anglepoise lamp on.",
  "COLOUR: from about #5a5f5a at the top to #1a1c1a at the bottom: grey-green walls, pale timber, dark floor.", True),
 (16, "Room \"The Long Room\": home Rooms carousel card (tall), Rooms index (full screen), room page gallery (3:2) and photo viewer (16:10), the Today side of the before-and-after slider (16:9), next-room panel, menu picture for Stories.", HERO, "Same place as 10, 15, 20, 24, 39 and 40. Twin of 20.", None,
  f"Evening in {LONG}, nobody in. A dozen anglepoise lamps lit over the desks, papers and box files left out, chairs pushed back at different angles, a coat over one chair, the long timber table running down the right-hand side, the glass office lit at the far end.",
  "COMPOSITION: from a tripod at standing height in the near left corner, looking diagonally down the room at about 35 degrees, so the columns and windows recede to the right; the warmest cluster of lamps sits a little left of centre in the middle quarter of the width.",
  "LIGHT: early evening, blue dusk through the arched windows, warm pools from the lamps, the far glass office glowing.",
  "COLOUR: from about #4c4a45 at the top to #151412 at the bottom: warm brick and lamplight against dusk blue, dark floor.", True),
 (17, "Room \"Studio North\": home Rooms carousel card, Rooms index (full screen), room page gallery and photo viewer, the Today side of the slider, next-room panel; Team card for Nora Quill.", HERO, "Same place as 21 and 25. Twin of 21.", None,
  f"Inside {STUDIO}. A simple interview set: two low chairs angled towards each other on a dark rug, a small side table, three cinema cameras on tripods, light stands with soft boxes and black flags, cables taped down, the lighting grid glowing above.",
  "COMPOSITION: from a tripod at standing height near the back left corner, looking diagonally across the studio at about 35 degrees, the lit set a little right of centre in the middle quarter of the width, cameras and stands at uneven heights, one stand partly cut by the left edge.",
  "LIGHT: the set lit by one big soft key light from the right, the rest of the studio falling to black, a little cold spill from the control-room window.",
  "COLOUR: from about #3a4048 at the top to #0d0f12 at the bottom: charcoal blacks, soft cool highlights.", False),
 (18, "Room \"The Vault\": home Rooms carousel card, Rooms index (full screen), room page gallery and photo viewer, the Today side of the slider, next-room panel.", HERO, "Same place as 14, 22 and 26. Twin of 22.", None,
  f"Inside {VAULT}. A long run of rolling shelving closed tight except for one aisle cranked open, the open aisle lit, a library step stool and a trolley with two boxes in the aisle.",
  "COMPOSITION: from a tripod at standing height off to the left of the shelving run, looking across it at about 35 degrees so the open aisle cuts into the frame a little right of centre in the middle quarter of the width; the arches overhead repeat but the shelving units are uneven heights and one crank handle is turned.",
  "LIGHT: cool LED strips, the open aisle brighter, the closed shelving in grey half light, warm brick catching the edges.",
  "COLOUR: from about #55524b at the top to #181715 at the bottom: grey steel, warm dark brick.", False),
 (19, "Room \"The Listening Room\": home Rooms carousel card, Rooms index (full screen), room page gallery and photo viewer, the Today side of the slider, next-room panel; Team card for Sam Ashdown.", HERO, "Same place as 23 and 27. Twin of 23.", None,
  f"Inside {LISTEN}. The brass lamp on, faders on the mixing desk at uneven levels, a pair of headphones on the bench, a paper cup, one chair turned away from the desk, the window showing a dark blue evening.",
  "COMPOSITION: from a tripod at seated height in the corner behind the door, looking diagonally across the room at about 35 degrees, the mixing desk and lamp a little left of centre in the middle quarter of the width, the speakers at slightly different angles.",
  "LIGHT: evening, one warm lamp and the faint glow of the desk meters, blue dusk in the window.",
  "COLOUR: from about #4a4540 at the top to #12100e at the bottom: warm brown-grey panels, amber lamp, near black.", False),
 (20, "Room \"The Long Room\": the 2014 side of the before-and-after slider (16:9).", WIDE + " " + PAIR.format(m=16), "Same place as 16. Twin of 16.", None,
  f"The first floor of a 19th-century red-brick bonded warehouse on Bristol's harbourside in 2014, years before it became a newsroom (the same room as photo 16):{LONG.split(':')[1].split(', plain steel-legged')[0]}. No desks, no lamps, no glass office yet: the far end is an open brick wall with a boarded doorway, pigeon feathers and dust on the boards, a pallet and a stack of old timber, a puddle under one window.",
  "COMPOSITION: identical to photo 16: tripod at standing height in the near left corner, looking diagonally down the room at about 35 degrees, columns and windows receding to the right in exactly the same places.",
  "LIGHT: flat grey daylight through dirty window panes, dust in the air, cold and empty.",
  "COLOUR: from about #6a645a at the top to #26231f at the bottom: dusty brick, grey light, dark boards.", False),
 (21, "Room \"Studio North\": the 2014 side of the slider (16:9).", WIDE + " " + PAIR.format(m=17), "Same place as 17. Twin of 17.", None,
  "The same brick bay of the Bristol warehouse as photo 17 in 2014, before it became a studio: bare red brick walls with old whitewash, the same timber roof trusses with no lighting grid, the same cast-iron column left of centre, a broken concrete floor, a high boarded-up window where the control-room window will be, a rusted chain hoist hanging from a truss.",
  "COMPOSITION: identical to photo 17: tripod at standing height near the back left corner, looking diagonally across the bay at about 35 degrees, column and trusses in exactly the same places.",
  "LIGHT: grey daylight leaking around the boarded window and through gaps in the roof, dusty shafts kept subtle.",
  "COLOUR: from about #5f5a52 at the top to #201e1b at the bottom: dusty brick, grey light.", False),
 (22, "Room \"The Vault\": the 2014 side of the slider (16:9).", WIDE + " " + PAIR.format(m=18), "Same place as 18. Twin of 18.", None,
  "The same barrel-vaulted brick cellar as photo 18 in 2014, empty: damp brick arches with white salt bloom, a wet uneven stone floor with shallow puddles, an old wooden barrel stave and a broken crate, a single bare bulb on a cable.",
  "COMPOSITION: identical to photo 18: tripod at standing height off to the left, looking across the cellar at about 35 degrees, the arches in exactly the same places.",
  "LIGHT: one bare bulb and weak daylight from a grating, cold, damp shine on the floor.",
  "COLOUR: from about #5a5650 at the top to #1c1a18 at the bottom: damp brick, grey-green shadow.", False),
 (23, "Room \"The Listening Room\": the 2014 side of the slider (16:9).", WIDE + " " + PAIR.format(m=19), "Same place as 19. Twin of 19.", None,
  "The same small room as photo 19 in 2014, when it was a disused office: bare cracked plaster walls, the same small deep-set arched window, an old cast-iron radiator, a broken swivel chair, a cardboard box of old cables, a strip light hanging loose.",
  "COMPOSITION: identical to photo 19: tripod at seated height in the corner behind the door, looking diagonally across the room at about 35 degrees, the window in exactly the same place.",
  "LIGHT: flat grey daylight from the window only.",
  "COLOUR: from about #625c54 at the top to #211f1c at the bottom: dusty plaster, grey light.", False),
 (24, "Home \"Documents first\" reel: starts small and grows to fill the screen; Long Room gallery (4:5); Team card for Owen Hartley (4:5).", HERO, "Same place as 16 (the Long Room).", "One reporter, a man in his forties in a rolled-sleeve shirt, sits at the far side of the table with his back to the camera, reading a file, one hand flat on an open box.",
  f"The long scrubbed timber table in {LONG}, covered end to end in open archive box files, bundles of paper, coloured tabs, a laptop pushed aside, a mug, reading glasses.",
  "COMPOSITION: from behind the reporter's shoulder and to the left, at standing height, the table running away diagonally to the right; the reporter sits a little left of centre in the middle quarter of the width, the boxes spread unevenly and two lids lean against each other.",
  "LIGHT: late afternoon light from the arched windows on the left, one anglepoise lamp on, long soft shadows across the boxes.",
  "COLOUR: from about #56514a at the top to #121314 at the bottom: warm grey paper, brick, dark floor.", True),
 (25, "Studio North gallery (4:5) and photo viewer (16:10); menu picture for Rooms.", CARD, "Same place as 17 (Studio North).", None,
  f"Inside {STUDIO}. One empty wooden chair on the bare studio floor, caught in a single hard pool of light from above, a strip of gaffer tape marking its spot, a cable snaking away out of frame.",
  "COMPOSITION: from a low angle about 30 degrees off the chair's front, the chair a little right of centre and slightly turned, the pool of light an uneven oval, the rest of the frame falling into black.",
  "LIGHT: one hard spot light from the grid above, everything else near black.",
  "COLOUR: from about #33403f at the top to #101414 at the bottom: near black with one cool-white pool.", False),
 (26, "Vault gallery (4:5) and photo viewer; evidence board exhibit F (4:5).", CARD, "Same place as 18 (the Vault).", None,
  f"An archive box on a steel table in {VAULT}: lid off, strips of black-and-white film negatives in translucent sleeves, a few contact sheets with rows of tiny dark frames too small to make out, a loupe lying on top, white cotton gloves beside the box.",
  "COMPOSITION: from above at about 60 degrees, the box a little left of centre and turned at an angle, sleeves fanned out unevenly, one glove half off the table edge.",
  "LIGHT: a cool LED strip above and a small warm task lamp from the right, soft shadows.",
  "COLOUR: from about #5a5348 at the top to #1a1814 at the bottom: grey card, black film, dark steel.", True),
 (27, "Listening Room gallery (4:5) and photo viewer.", CARD, "Same place as 19 (the Listening Room).", None,
  f"A pair of well-used studio headphones hanging from a brass hook on a charcoal fabric acoustic panel in {LISTEN}, the coiled cable hanging down, a timber slat diffuser beside it.",
  "COMPOSITION: close, from slightly below and to the left, the headphones a little right of centre and hanging slightly crooked, the panel seams running diagonally behind.",
  "LIGHT: warm glow from the brass lamp out of frame on the right, soft shadow on the panel.",
  "COLOUR: from about #4a4642 at the top to #141210 at the bottom: charcoal fabric, warm highlights.", False),
 (28, "Home \"Who we are\" headline pill; menu picture for About.", CARD + " " + PILL.format(h="61 people in an old bonded warehouse on Bristol's quay"), "Same building as 29.", None,
  "The red-brick bonded warehouse on Harrowgate Quay in Bristol at dusk, seen from across the harbour water: a tall Victorian brick facade with rows of round-arched windows, a few windows lit warm on the first floor, iron hoist doors, the dark water in front with a moored narrowboat.",
  "COMPOSITION: from across the water at an angle of about 40 degrees, the facade running away to the right so the lit windows form one strong band through the middle of the frame, the building a little left of centre, the narrowboat cut by the right edge.",
  "LIGHT: blue dusk, warm lit windows, reflections broken by ripples.",
  "COLOUR: from about #7a6a5a at the top to #2a2420 at the bottom: rust brick, blue dusk, warm window light.", True),
 (29, "Contact page picture (3:2); menu picture for Contact.", CARD, "Same building as 28.", None,
  "The street entrance of the same red-brick bonded warehouse on Harrowgate Quay, Bristol: a tall arched doorway with a heavy timber door painted deep bottle green, worn brass handle, a blank brass plate with nothing engraved, cobbles wet with rain, a bicycle locked to a railing, a drainpipe running down the brick.",
  "COMPOSITION: from the pavement at about 35 degrees to the wall, the door a little right of centre, the bicycle partly cut by the left edge, the cobbles leading in diagonally.",
  "LIGHT: grey rainy morning, wet cobbles shining, a dim lamp above the door.",
  "COLOUR: from about #4d5a55 at the top to #161a18 at the bottom: bottle green, wet brick, dark cobbles.", True),
 (30, "About page headline pill.", WIDE + " " + PILL.format(h="Lampblack is the soot that old printers mixed into ink"), "", None,
  "An old printer's workbench: a dented round tin of thick black letterpress ink with the lid off, a glossy rubber brayer roller lying across a glass inking slab smeared with black ink, a palette knife, ink-stained rag, worn timber bench top.",
  "COMPOSITION: from low and close at about 25 degrees above the bench, the brayer running diagonally across the middle band of the frame with the ink tin a little left of centre behind it, the smear trailing out to the right.",
  "LIGHT: soft window light from the left catching the gloss of the wet ink and the roller.",
  "COLOUR: from about #5b5650 at the top to #1a1917 at the bottom: deep glossy black ink, worn timber, grey light.", True),
 (31, "Home \"Who we are\" headline pill; Salt Ledger film strip (16:9).", WIDE + " " + PILL.format(h="We take no advertising and answer to 18,400 members"), "Same town as 7 (Newlyn).", None,
  "A Methodist church hall in Newlyn, Cornwall, set out for a vote count: rows of grey folding chairs, two trestle tables pushed together with a sealed grey plastic ballot box on top, a stack of blank paper, a tea urn on a side table, pale green painted walls, a parquet floor.",
  "COMPOSITION: from the side of the hall at about 40 degrees, the trestle tables and ballot box forming one bold band through the middle of the frame a little left of centre, the chairs in uneven rows with a few out of line.",
  "LIGHT: early evening, cool daylight from high windows mixed with warm hanging pendant lights.",
  "COLOUR: from about #6a6458 at the top to #1f1d19 at the bottom: pale green walls, grey chairs, honey floor.", True),
 (32, "Salt Ledger film strip (16:9).", WIDE, "Same town as 7 (Newlyn).", "Three or four fish market workers in waterproof bib trousers, wellies and hooded jackets, seen from behind and side-on at a distance, bending over the boxes; one holds a clipboard down at his side.",
  "The fish auction hall at Newlyn at 5 am: a wet concrete floor with rows of white plastic boxes of iced fish, hake and monkfish, a hose on the floor, steel roller doors open to the dark quay.",
  "COMPOSITION: from a raised walkway at the side, looking down at about 40 degrees, the workers grouped unevenly a little right of centre, the boxes in broken lines rather than a grid, the open door cut by the left edge.",
  "LIGHT: hard cold fluorescent light in the hall, black night outside the door.",
  "COLOUR: from about #5a666b at the top to #161b1e at the bottom: cold blue-white, silver fish, wet grey floor.", True),
 (33, "Salt Ledger and Paper Coast film strips (16:9).", WIDE, "Same harbour as 7.", None,
  "A granite harbour wall in a winter storm: a heavy grey wave bursting white over the wall, spray hanging in the air, a navigation light on a post at the end of the wall, wet stone, dark sea.",
  "COMPOSITION: from the shore along the wall at about 30 degrees, the wall running away to the right, the burst of spray a little left of centre and rising out of the top of the frame, the horizon low and slightly uneven with the swell.",
  "LIGHT: storm light, dark heavy cloud with one pale patch, high shutter speed freezing the spray.",
  "COLOUR: from about #55626a at the top to #141a1e at the bottom: storm grey, white spray, slate sea.", False),
 (34, "Nine Winters film strip (16:9).", WIDE, "", None,
  "An empty courtroom in an older English Crown Court: rows of dark oak benches with worn green leather seats, a raised wooden dock with a glass screen, brass rails, a jug of water and a glass left on a bench, cream walls with oak panelling.",
  "COMPOSITION: from the back corner of the public gallery at about 35 degrees, the benches stepping away diagonally, the dock a little right of centre, one bench seat folded down out of line.",
  "LIGHT: soft daylight from high windows on the left, quiet and dim.",
  "COLOUR: from about #5c544a at the top to #1b1815 at the bottom: dark oak, muted green, cream.", True),
 (35, "Nine Winters film strip (16:9); evidence board exhibit D (4:5); home Dispatch newsletter card (16:10).", CARD, "", None,
  "A small kitchen table in a terraced house in Leeds covered in case files: lever-arch folders, bundles of letters in rubber bands, a ring binder open with pages flagged with coloured tabs, a mug of tea, a pair of reading glasses, a phone face down, a checked tablecloth, a kettle on the worktop behind.",
  "COMPOSITION: from standing height at a corner of the table, looking down at about 45 degrees, the open binder a little left of centre, the piles uneven and one folder sliding off the edge.",
  "LIGHT: cool morning light from a window on the right, a warm cooker-hood light in the background.",
  "COLOUR: from about #625a4f at the top to #1e1b17 at the bottom: worn wood, paper cream, muted check.", True),
 (36, "Nine Winters film strip (16:9).", WIDE, "", None,
  "The tall outer wall of an old Victorian prison in snow: dark soot-stained stone, a curved top with a rounded anti-climb pipe, snow settled on every ledge, a single bare tree outside the wall, a lamppost, untouched snow on the verge.",
  "COMPOSITION: from the street at a sharp angle so the wall runs away to the right, the tree a little left of centre in front of the wall, the wall's top cutting the frame on a slight diagonal.",
  "LIGHT: grey snowy afternoon, flat white light, a few snowflakes.",
  "COLOUR: from about #737679 at the top to #222427 at the bottom: white-grey sky and snow, dark stone.", False),
 (37, "Paper Coast film strip (16:9).", WIDE, "Same building as 9.", None,
  "Inside the closed newspaper's print room in Watchet: an old letterpress or small offset printing press under grey dust sheets, one sheet slipped off to show a black iron flywheel and rollers, stacks of blank newsprint, a bare plaster wall, dust on everything.",
  "COMPOSITION: from a low angle about 40 degrees off the side of the press, the exposed flywheel a little right of centre, the dust sheets draped unevenly, a stool knocked over in the foreground.",
  "LIGHT: grey daylight from a dirty skylight, soft dusty falloff.",
  "COLOUR: from about #605c55 at the top to #1c1b19 at the bottom: dusty grey, black iron, dim corners.", False),
 (38, "Paper Coast film strip (16:9); menu picture for Team.", CARD, "", "Three people, a young woman and two older men, sit at a pub table with laptops open, seen from behind and the side at a distance; one is mid-gesture, one drinks from a pint glass.",
  "The back room of an old coastal pub in Somerset: a low beamed ceiling, a dark panelled wall, a coal fire in a small grate, a round copper-topped table with three laptops, notebooks and pints, a dog asleep under a chair.",
  "COMPOSITION: from the doorway at standing height, at about 35 degrees to the table, the group a little left of centre and bunched unevenly, the fire cut by the right edge, a chair back blurred in the near foreground.",
  "LIGHT: evening, warm wall lamps and firelight, cool laptop glow on the table.",
  "COLOUR: from about #5e5246 at the top to #1b1713 at the bottom: warm amber and brown, small cool screen glow.", True),
 (39, "Lamplighters film strip (16:9); Long Room gallery (3:2).", WIDE, "Same place as 16 (the Long Room).", None,
  f"One of the tall round-arched windows of {LONG.split(':')[0]} at 3 am, seen from inside: small iron-framed panes, rain drops on the glass, the Bristol harbourside outside with dark water, a few lit windows across the water, a crane silhouette, a desk lamp's warm reflection in one pane.",
  "COMPOSITION: from inside at an angle of about 35 degrees to the window, the window a little right of centre and cut by the top edge, a desk corner and a mug in soft focus in the bottom left.",
  "LIGHT: night, city lights outside, warm lamp reflection inside, deep shadow on the brick reveal.",
  "COLOUR: from about #3c4652 at the top to #0e1115 at the bottom: night blue, small warm and orange lights.", False),
 (40, "Lamplighters film strip (16:9); home Dispatch newsletter card (16:10).", WIDE, "Same place as 16 (the Long Room).", None,
  f"The top of a grey steel filing cabinet in {LONG.split(':')[0]} used as a tea point at night: a stainless kettle, five mismatched mugs, a jar of teaspoons, an open packet of biscuits, a carton of milk, tea rings on the metal, a pinned cable.",
  "COMPOSITION: from a little above and about 30 degrees off the cabinet front, the kettle a little left of centre, the mugs in an uneven cluster, one mug handle broken, a lamp glow on the right.",
  "LIGHT: night, a warm desk lamp nearby, the room behind falling to dark.",
  "COLOUR: from about #5c5750 at the top to #1a1917 at the bottom: grey steel, warm lamp, assorted muted mugs.", True),
]

assert sorted(p[0] for p in P) == list(range(1, 41))

# Photos are numbered in generation order, grouped by place: the reference shot of each place first,
# then its 2014 twin where it has one, then the other shots of that place, then the stand-alone photos.
ORDER = [16, 20, 24, 15, 10, 39, 40, 17, 21, 25, 18, 22, 14, 26, 19, 23, 27, 7, 11, 32, 33, 31, 28, 29, 9, 37,
         1, 2, 3, 4, 5, 6, 8, 12, 13, 30, 34, 35, 36, 38]
M = {old: i + 1 for i, old in enumerate(ORDER)}
GROUPS = [  # name, first, last, note
    ("The Long Room", 1, 7, "Inside the newsroom floor of the Bristol warehouse."),
    ("Studio North", 8, 10, "The blacked-out film studio in the same warehouse."),
    ("The Vault", 11, 14, "The vaulted brick cellar archive under the warehouse."),
    ("The Listening Room", 15, 17, "The small audio room in the same warehouse."),
    ("Newlyn, Cornwall", 18, 22, "The fishing town in the film The Salt Ledger."),
    ("The warehouse outside", 23, 24, "Lampblack's building on Harrowgate Quay, seen from outside."),
    ("Watchet, Somerset", 25, 26, "The seafront newspaper office in the film Paper Coast."),
    ("Stand-alone photos", 27, 40, "Each of these is its own scene, so they can be made in any order."),
]
def grp(n): return next(g for g in GROUPS if g[1] <= n <= g[2])
def ren(t): return re.sub(r"photo (\d+)", lambda m: f"photo {M[int(m.group(1))]}", t)
P = sorted([(M[p[0]], ren(p[1]), ren(p[2]), p[3], p[4], ren(p[5]), ren(p[6]), p[7], p[8], p[9]) for p in P])
P = [(p[0], p[1], p[2], ("" if grp(p[0])[0] == "Stand-alone photos" else
      (f"Group: {grp(p[0])[0]}, photos {grp(p[0])[1]} to {grp(p[0])[2]}. " +
       ("This is the group's reference shot: make it first." if p[0] == grp(p[0])[1] else f"Use photo {grp(p[0])[1]} as a reference image."))),
      *p[4:]) for p in P]
PEOPLE_N = [p[0] for p in P if p[4]]

def prompt(p):
    n, used, crop, same, ppl, subject, comp, light, colour, text = p
    parts = [f"Documentary photograph. {subject}", comp, light, colour, crop, EDGE, STYLE,
             people(ppl) if ppl else NOPEOPLE]
    if text: parts.append(TEXTRULE)
    parts += [OUTPUT, AVOID]
    return "\n\n".join(parts)

md = []
md.append(f"""# Lampblack image prompts

The site uses exactly 40 photographs. Each one below has a single prompt that stands on its own: it carries the subject, the angle and framing, the crops the site will make, the light, the colour, the shared house style, the people rule, the output size and the list of things to avoid. Paste the text block into your image generator as it is.

People appear in {len(PEOPLE_N)} of the 40 photos (numbers {', '.join(map(str, PEOPLE_N))}), always turned away from the camera with no face visible. There are no portraits or headshots anywhere on the site; the Team cards use photos of each person's work instead.

## File names

Every file is named with its prompt number first, then a short name taken from its caption: photo 18 is `18-fishing-boats-in-a-cornish-harbour.jpg` as an original. Numbers run 1 to 40 with no gaps, in the same order as this file, and photos of the same place sit together in the order you should make them, so you can tick them off as you go. The full list is in the table below and in `js/photos.js`.

You don't have to rename anything by hand. Save each generated picture with its number at the front (for example `18.png` or `018-final.webp`) in any folder and run:

```
python3 tools/build_photos.py path/to/that/folder --gemini
```

The script reads the leading number (or, failing that, the short name), removes the Gemini sparkle (`--gemini`), trims any plain border the generator added and writes AVIF and WebP versions in four widths into `img/`. Numbered and plain names both work. Any photo not yet made keeps showing its tinted block and caption on the site, so you can add them a few at a time.

## How to get a consistent set

- The photos are grouped by place, and each group starts with its reference shot: **1** (the Long Room), **8** (Studio North), **11** (the Vault), **15** (the Listening Room), **18** (Newlyn), **23** (the warehouse outside) and **25** (Watchet). Make the reference shot first, then use it as a reference image for the rest of its group. Text alone will not keep a room the same from shot to shot; a reference image will.
- Each room's 2014 twin comes straight after its reference shot and must line up with it exactly, because the site wipes one over the other: generate **2** from **1**, **9** from **8**, **12** from **11** and **16** from **15**, with the same camera position and framing.
- Photos 27 to 40 stand alone and can be made in any order.
- Use a new seed for every other image.
- Generate at the largest size your tool offers (ideally 2x the 3:2 output) and let the script downscale.
- Midjourney: add `--ar 3:2 --style raw --q 2 --no text, letters, logo, watermark, border, frame`. Other tools: set the aspect ratio to 3:2 in the settings and put the Avoid line in the negative prompt box if there is one.

## How the pictures are cropped

Every photo is generated at 3:2 and the site cuts it to fit each slot. Pictures also sit slightly oversized in their frames (about 12% on each side) so they can drift with scroll, which makes every crop a little tighter than its shape suggests.

| Slot | Shape | What survives of a 3:2 photo |
|---|---|---|
| Full-screen header on desktop | 16:9 to 21:9 | full width, middle half to two thirds of the height |
| Full-screen header on a phone | about 9:19 | only the middle quarter of the width |
| Story, film and team cards, evidence board, room gallery | 4:5 | middle 43% of the width |
| Hover previews | 4:3 | middle 72% of the width |
| Service pictures, newsletter cards, photo viewer | 16:10 | about 80% of the width, three quarters of the height |
| Film strips, before-and-after slider | 16:9 | about 80% of the width, two thirds of the height |
| Inline headline pills (22, 23, 36) | about 2:1, 60 px wide | middle 80% of the width, middle 58% of the height |

That is why every prompt asks for the subject to sit inside the middle half of the frame, a little off centre, and why the headers keep their bottom quarter free for the headline.

## Rules for the edges

Every photo must fill the canvas to all four edges. Each prompt has an EDGE TO EDGE sentence and the Avoid line repeats it: no white or coloured border, frame, mat, rounded corners, drop shadow, letterbox bars, vignette box, watermark, logo, sparkle or text in a corner, and never a photo of a printed or framed picture.

A prompt cannot remove a generator's own corner watermark. If a tool stamps one on, regenerate on a plan or tool that doesn't, and don't save that file. The prep script trims a plain flat border as a safety net, but it can't fix a watermark or a fancy frame.

## Shared style

Every prompt already contains this paragraph word for word:

> {STYLE.replace('STYLE: ', '')}

The colours follow the site: soot black, newsprint grey, harbour slate and steel blue, with the highlighter yellow (#e2c84b) appearing only where it is real, such as the highlighter in 5 and 34.

## All 40 at a glance

| # | Group | File | Used on | People |
|---|---|---|---|---|""")
for p in P:
    slug, label, a, b = PH[p[0]]
    md.append(f"| {p[0]} | {grp(p[0])[0]} | `{p[0]}-{slug}.jpg` | {p[1]} | {'Yes' if p[4] else 'No'} |")
md.append("")
md.append("## The prompts")
for p in P:
    g = grp(p[0])
    if p[0] == g[1]: md.append(f"\n## {g[0]} (photos {g[1]} to {g[2]})\n\n{g[3]}")
    slug, label, a, b = PH[p[0]]
    md.append(f"\n### {p[0]}. {label}\n")
    md.append(f"File: `img/{p[0]}-{slug}.jpg`. Used on: {p[1]} Generate at 3:2.")
    if p[3]: md.append(f"\n{p[3]}")
    md.append("\n```text\n" + prompt(p) + "\n```")
out = ROOT / 'docs' / 'image-prompts.md'
out.parent.mkdir(exist_ok=True)
out.write_text("\n".join(md) + "\n")
print(out, len(P), 'prompts; people in', PEOPLE_N)
