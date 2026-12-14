# Ground truth review (Keshav)

How to use: open each video, tick what's right, fix what's wrong **in the JSON file** (or write corrections here and Claude will apply them). When a video is done, set `"reviewed_by_human": true` in its file. Unreviewed ground truth doesn't count in the eval.

What to check per video (about 5 min each):
1. **Ingredients:** is anything missing or extra? Is each amount what the creator actually says or shows? Note the creator's words for vague ones ("thoda sa").
2. **Steps:** does the list match what happens? Fill or correct each start time (M:SS) to when that step **starts on screen**.
3. **Expected outcome:** is it right? (recipe / recipe_with_video / caption_only_recipe / honest_message)


## Rajma tofu tortilla (fit.khurana)  
https://www.instagram.com/reel/DS2ESuHDACk/ · `instagram__DS2ESuHDACk.json` · expected: **caption_only_recipe**

> Rajma: kidney-bean safety rule should fire.

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: caption)
- [ ] boiled rajma: 100 g
- [ ] tofu: 70-80 g
- [ ] red chilli powder: 1/2 tsp
- [ ] black pepper: 1/4 tsp
- [ ] jeera powder: 1/2 tsp
- [ ] salt: to taste
- [ ] schezwan chutney: 1 tsp
- [ ] whole wheat tortilla or chapati: 1
- [ ] oil: 1 tsp
- [ ] Greek yogurt: 2-3 tbsp
- [ ] chilli sauce: 1 tbsp
- [ ] tomato, finely chopped: 2-3 tbsp
- [ ] fresh coriander: a handful
- [ ] lemon juice: 1 tbsp
- [ ] ketchup (optional): 1/2 tbsp
- [ ] salt (salsa): to taste
- [ ] Nothing missing

**Steps** (start time on screen)
- [ ] 1. Mash rajma and tofu with spices and schezwan chutney · starts __:__
- [ ] 2. Cook tortilla one side, flip, spread filling, oil, crisp both sides · starts __:__
- [ ] 3. Mix yogurt and chilli sauce · starts __:__
- [ ] 4. Mix the salsa · starts __:__
- [ ] 5. Layer sauce and salsa, fold, cut, serve · starts __:__

## Schezwan paneer disc (cookingdiaryathome)  
https://www.instagram.com/reel/DaxguT_BY8s/ · `instagram__DaxguT_BY8s.json` · expected: **honest_message**

> Caption has ingredients and only the air-fry step: method incomplete, no video. Expect the honest message.

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: caption)
- [ ] paneer: 1/2 cup
- [ ] onion: 1/4 cup
- [ ] sweet corn: 1/4 cup
- [ ] capsicum: 1/4 cup
- [ ] chilli flakes: 1/2 tsp
- [ ] oregano: 1/2 tsp
- [ ] salt: 1/2 tsp
- [ ] schezwan sauce: 2 tbsp
- [ ] butter: as required
- [ ] bread slices: 5-6
- [ ] cheese: 1/2 cup
- [ ] Nothing missing

**Steps** (start time on screen)
- [ ] 1. Air fry 5-6 min at 170C · starts __:__

## Creamy mushroom with herb rice (culinarychaser)  
https://www.instagram.com/reel/Dc-gqR8B-G2/ · `instagram__Dc-gqR8B-G2.json` · expected: **honest_message**

> Caption has ingredients but NO method, and no video exposed: per control room rule, expect the honest message (or a partial recipe with a clear note, if we decide so).

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: caption)
- [ ] mushroom: 200 g
- [ ] oil: 1 tsp
- [ ] butter: 1 tsp
- [ ] garlic, chopped: 1 tsp
- [ ] onion, chopped: 1/4 cup
- [ ] capsicum, diced: 1 small
- [ ] boiled sweet corn: 1/4 cup
- [ ] oregano: 1/2 tsp
- [ ] chilli flakes: 1/2 tsp
- [ ] salt: to taste
- [ ] paneer (gravy): 100 g
- [ ] peri peri masala: 1/2 tsp
- [ ] Kashmiri mirch powder: 1/2 tsp
- [ ] chilled water: 1/4 cup
- [ ] water to adjust: 1/4 cup
- [ ] processed cheese: 1 cube
- [ ] fresh coriander: none given
- [ ] oil (rice): 1/2 tsp
- [ ] butter (rice): 1/2 tsp
- [ ] garlic (rice): 1 tsp
- [ ] oregano (rice): 1/2 tsp
- [ ] chilli flakes (rice): 1/2 tsp
- [ ] carrot, chopped: 2 tbsp
- [ ] french beans, chopped: 2 tbsp
- [ ] boiled rice: 2 cups
- [ ] salt (rice): to taste
- [ ] coriander (rice): none given
- [ ] roasted sesame seeds: 1 tbsp
- [ ] Nothing missing

**Steps** (start time on screen)
- (caption has no method)

## Paneer makhani sliders (salonikukreja)  
https://www.instagram.com/reel/DfUcs4ropLp/ · `instagram__DfUcs4ropLp.json` · expected: **caption_only_recipe**

> Full method in caption; no video exposed.

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: caption)
- [ ] ghee: 1/2 tbsp
- [ ] ginger garlic paste: 1 tbsp
- [ ] soaked cashews: 1/4 cup
- [ ] soaked Kashmiri chillies: 2
- [ ] Kashmiri chilli powder: 1 tsp
- [ ] green chilli: 1
- [ ] onion, big chunks: 1
- [ ] tomato puree: 1/2 cup
- [ ] garam masala: 1/2 tsp
- [ ] vinegar: 1/2 tsp
- [ ] sugar: 1/2 tsp
- [ ] salt: to taste
- [ ] water: as required
- [ ] butter: 1 tbsp
- [ ] fresh cream: 2 tbsp
- [ ] kasuri methi: 1/4 tsp
- [ ] paneer: 200 g
- [ ] pav: 6
- [ ] shredded cheese: 1 cup
- [ ] onion, diced (kachumber): 2 small
- [ ] tomato, diced (kachumber): 2 small
- [ ] coriander: 2 tbsp
- [ ] lime juice: 1/2 tbsp
- [ ] green chilli (kachumber): 1 small
- [ ] melted butter: none given
- [ ] Nothing missing

**Steps** (start time on screen)
- [ ] 1. Ghee, onion, ginger garlic paste, green chilli · starts __:__
- [ ] 2. Add cashews, red chilli, dry spices · starts __:__
- [ ] 3. Add tomato puree and salt · starts __:__
- [ ] 4. Cook, cool, blend smooth · starts __:__
- [ ] 5. Fry paneer golden · starts __:__
- [ ] 6. Add gravy; finish with butter, cream, kasuri methi · starts __:__
- [ ] 7. Toast pav on tawa with butter · starts __:__
- [ ] 8. Fill with gravy, kachumber · starts __:__
- [ ] 9. Top with cheese, close, melt under a lid · starts __:__
- [ ] 10. Serve with kachumber · starts __:__

## Butter garlic soya skewers (feastlyfit)  
https://www.instagram.com/reel/DfUnq4vCO9D/ · `instagram__DfUnq4vCO9D.json` · expected: **recipe_with_video**

> The only reel whose embed exposed the mp4 in Phase 0: expected to get clips (control room answer 1).

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: caption)
- [ ] soya chunks: 80 g
- [ ] water: none given
- [ ] salt (boiling): to taste
- [ ] sugar: a pinch
- [ ] ginger garlic paste: 1/2 tbsp
- [ ] Greek yogurt or hung curd: 3 tbsp
- [ ] fresh cream (marinade): 2 tbsp
- [ ] cheese cube, grated: 1
- [ ] oregano: 1 tbsp
- [ ] black pepper: 1 tsp
- [ ] red chilli powder: 2 tsp
- [ ] maida or corn flour: 1/2 tbsp
- [ ] salt (marinade): to taste
- [ ] butter: none given
- [ ] garlic cloves, minced: 10-12
- [ ] chilli flakes: to taste
- [ ] maida (sauce): 1 tsp
- [ ] water (sauce): as required
- [ ] low-fat fresh cream (sauce): 3 tbsp
- [ ] salt (sauce): to taste
- [ ] honey: to taste
- [ ] fresh coriander: none given
- [ ] Nothing missing

**Steps** (start time on screen)
- [ ] 1. Boil soya chunks with salt, sugar, ginger garlic paste · starts __:__
- [ ] 2. Drain and squeeze · starts __:__
- [ ] 3. Mix the marinade · starts __:__
- [ ] 4. Coat soya, marinate 15-20 min · starts __:__
- [ ] 5. Skewer and air fry 180C 18 min · starts __:__
- [ ] 6. Sauce: butter, garlic 2-3 min · starts __:__
- [ ] 7. Add chilli flakes, maida, then water, cream, salt, honey, coriander · starts __:__
- [ ] 8. Cook until thick · starts __:__
- [ ] 9. Drizzle over skewers and serve · starts __:__

## Crispy onion snacks (N'Oven)  
https://www.youtube.com/watch?v=6RWfDDn0VYo · `youtube__6RWfDDn0VYo.json` · expected: **recipe** · 3:10

> Description has the full ingredient list and process: the happy-path slot (1).
> start_sec values are DRAFTS from model consensus (3.5-flash-lite / 3.8-flash, Phase 0). Correct them while watching.

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: description)
- [ ] onion: 2 big
- [ ] green chilli: 2
- [ ] cumin: 1/2 tsp
- [ ] salt: to taste
- [ ] chilli powder: 1 tsp
- [ ] coriander leaves: 2 tbsp
- [ ] mustard oil: 2 tsp
- [ ] rice flour: 1/2 cup
- [ ] water: 2 tbsp
- [ ] oil for frying: none given
- [ ] Nothing missing

**Steps** (start time on screen)
- [ ] 1. Mix sliced onion, chilli, cumin, salt, chilli powder, coriander, mustard oil · starts 0:17
- [ ] 2. Add rice flour and water; mix · starts 1:00
- [ ] 3. Shape · starts 1:43
- [ ] 4. Fry in medium-hot oil · starts 1:52

## Instant rawa veg cutlet (Chef Ranveer Brar)  
https://www.youtube.com/watch?v=D3JXEo8_LQQ · `youtube__D3JXEo8_LQQ.json` · expected: **recipe** · 12:44

> Hindi narration, long video (12:44): slot 2 / language test.
> start_sec values are DRAFTS from model consensus (3.5-flash-lite / 3.8-flash, Phase 0). Correct them while watching.

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: description)
- [ ] curd, beaten: 1 cup
- [ ] salt (curd mixture): to taste
- [ ] sugar: 1/2 tsp
- [ ] black pepper powder: 1 1/2 tsp
- [ ] cardamom powder: 1/2 tsp
- [ ] degi red chilli powder: 1 tbsp
- [ ] coriander powder: 1/2 tbsp
- [ ] asafoetida: a pinch
- [ ] cumin powder: a pinch
- [ ] ginger garlic paste: 1 tsp
- [ ] water: 1 cup
- [ ] semolina: 2/3 cup
- [ ] oil (tadka): 1 tbsp
- [ ] cumin seeds: 1 tsp
- [ ] ginger, chopped: 1/2 inch
- [ ] carrot, chopped: 1
- [ ] french beans, chopped: 5-10
- [ ] green chilli, chopped: 2-4
- [ ] coriander leaves: 2 tbsp
- [ ] refined flour (slurry): 1/2 cup
- [ ] water (slurry): as required
- [ ] salt (slurry): to taste
- [ ] pizza cheese blend: 1/3 cup
- [ ] white bread crumbs: 1 1/2 cup
- [ ] oil for shallow frying: none given
- [ ] coriander sprig: none given
- [ ] Nothing missing

**Steps** (start time on screen)
- [ ] 1. Mix curd with salt, sugar and spices, ginger garlic paste and water · starts 1:40
- [ ] 2. Add semolina, mix, keep aside · starts 2:33
- [ ] 3. Tadka: oil, cumin, ginger, carrot, beans, chilli; saute 2-4 min · starts 4:19
- [ ] 4. Add the curd-semolina mixture; cook until the water is absorbed · starts 4:54
- [ ] 5. Cool, add coriander; portion, stuff with cheese and shape · starts 7:32
- [ ] 6. Dip in slurry, coat in crumbs, shallow fry until golden on both sides · starts 9:43

## Sweet banana poha (Maryzkitchen, Short)  
https://www.youtube.com/shorts/MudGT2vJR9M · `youtube__MudGT2vJR9M.json` · expected: **recipe** · 1:01

> Description has no recipe. All amounts come from the video; models disagree (3.8-flash guessed numbers tagged estimated, 3.5-flash-lite kept 'thoda sa' as vague). Good candidate for slot 4 (vague amounts): please note the creator's exact words.
> start_sec values are DRAFTS from model consensus (3.5-flash-lite / 3.8-flash, Phase 0). Correct them while watching.

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: video)
- [ ] poha: none given: 'thoda sa'? (check)
- [ ] water (to soak): none given
- [ ] grated coconut: none given (check)
- [ ] jaggery or sugar: none given (check)
- [ ] cardamom powder: none given (check)
- [ ] ghee: none given (check)
- [ ] cashews: none given (check)
- [ ] raisins: none given (check)
- [ ] banana: 1 (check)
- [ ] Nothing missing

**Steps** (start time on screen)
- [ ] 1. Soak/rinse the poha · starts 0:04
- [ ] 2. Mix coconut, sweetener and cardamom · starts 0:18
- [ ] 3. Fry cashews and raisins in ghee · starts 0:31
- [ ] 4. Combine with the poha · starts 0:36
- [ ] 5. Add mashed banana and serve · starts 0:47

## Kadhai Paneer (Chef Ranveer Brar)  
https://www.youtube.com/watch?v=nRPmoioNisI · `youtube__nRPmoioNisI.json` · expected: **recipe** · 8:53

> Description lists 'Salt to taste' twice and water without an amount.
> start_sec values are DRAFTS from model consensus (3.5-flash-lite / 3.8-flash, Phase 0). Correct them while watching.

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: description)
- [ ] coriander seeds: 1 1/2 tbsp
- [ ] cumin seeds (for masala): 2 tsp
- [ ] Kashmiri red chilli (whole): 4-5
- [ ] peppercorns: 1 1/2 tbsp
- [ ] salt (for masala): 1 tbsp
- [ ] oil: 1 tbsp
- [ ] cumin seeds: 1 tsp
- [ ] ginger, chopped: 1 inch
- [ ] onion, chopped: 2 large
- [ ] ginger garlic paste: 1 tsp
- [ ] turmeric powder: 1/2 tsp
- [ ] degi chilli powder: 1 tsp
- [ ] coriander powder: 1 tsp
- [ ] tomatoes, pureed: 2 large
- [ ] salt: to taste
- [ ] ghee: 1 tsp
- [ ] oil (second pan): 1 tsp
- [ ] onion, sliced: 1 medium
- [ ] capsicum, sliced: 1/2
- [ ] tomato, sliced: 1
- [ ] paneer, sliced: 250 g
- [ ] Kashmiri chilli powder: 1 tsp
- [ ] kadai masala (made above): 1 tbsp
- [ ] cream (optional): 1 tbsp
- [ ] coriander sprig: none given
- [ ] Nothing missing

**Steps** (start time on screen)
- [ ] 1. Dry roast coriander, cumin, Kashmiri chillies, peppercorns and salt until nutty · starts 2:24
- [ ] 2. Cool and grind into kadai masala · starts 3:24
- [ ] 3. Oil, cumin, ginger; saute onion and ginger garlic paste until raw smell goes · starts 3:58
- [ ] 4. Add turmeric, degi chilli and coriander powder; saute · starts 4:31
- [ ] 5. Add tomato puree, salt and water; cook the gravy · starts 5:06
- [ ] 6. New pan: ghee/oil, saute sliced onion, capsicum, tomato and paneer · starts 5:52
- [ ] 7. Add Kashmiri chilli powder and kadai masala; saute · starts 6:57
- [ ] 8. Add the gravy, then cream; garnish with coriander · starts 7:27

## Dal tadka (Your Food Lab)  
https://www.youtube.com/watch?v=yHLSvkxrKg0 · `youtube__yHLSvkxrKg0.json` · expected: **recipe** · 4:53

> Not run in Phase 0. Pressure cooker + hot tadka: exercises the safety rules. Fill start_sec while watching.

- [ ] Reviewed (then set reviewed_by_human: true)

**Ingredients** (source: description)
- [ ] tur dal: 1 cup
- [ ] chana dal: 1/4 cup
- [ ] masoor dal: 1/4 cup
- [ ] ghee (cooker): 1 tsp
- [ ] cumin seeds (cooker): 1 tsp
- [ ] ginger, julienne: 1 inch
- [ ] water: 5 cups
- [ ] turmeric (cooker): 1 tsp
- [ ] salt: to taste
- [ ] ghee: 1 tbsp
- [ ] cumin seeds: 1 tsp
- [ ] onion, chopped: 2 medium
- [ ] whole red chilli: 2-3
- [ ] garlic, chopped: 2 tbsp
- [ ] green chillies, chopped: 3-4
- [ ] ginger, chopped: 1 inch
- [ ] tomatoes, chopped: 2 medium
- [ ] turmeric powder: 1 tsp
- [ ] coriander powder: 1 tbsp
- [ ] red chilli powder: 1 tsp
- [ ] amchur powder: 1 tsp
- [ ] garam masala: 1 tsp
- [ ] kasuri methi: 1 tsp
- [ ] live charcoal + ghee: none given
- [ ] lemon juice: 1 tsp
- [ ] coriander leaves: 1 tbsp
- [ ] ghee (final tadka): 1 tbsp
- [ ] jeera (final tadka): 1 tsp
- [ ] red chilli powder (final tadka): 1 tsp
- [ ] asafoetida: 1/2 tsp
- [ ] whole red chilli (final tadka): 2-3
- [ ] fried onions: 3 tbsp
- [ ] Nothing missing

**Steps** (start time on screen)
- [ ] 1. Rinse and soak the dals 30 min · starts __:__
- [ ] 2. Cooker: ghee, cumin, ginger; add dal, water, turmeric, salt · starts __:__
- [ ] 3. Pressure cook 3-4 whistles; release naturally · starts __:__
- [ ] 4. Wok: ghee, cumin, onions until translucent · starts __:__
- [ ] 5. Add red chilli, garlic, green chilli, ginger · starts __:__
- [ ] 6. Add tomatoes, salt and powdered spices; cook until mushy · starts __:__
- [ ] 7. Add cooked dal, adjust water, boil 7-8 min · starts __:__
- [ ] 8. Smoke with charcoal and ghee 3-4 min · starts __:__
- [ ] 9. Lemon juice and coriander; pour the final tadka · starts __:__
