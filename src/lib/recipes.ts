/**
 * Recipe facts copied from the article pages.
 * Only ingredients, steps, yield, and the single time the page states.
 */
export const recipes: Record<
  string,
  { yield: string; totalTime: string; ingredients: string[]; steps: string[] }
> = {
  "wild-mushroom-risotto-with-dried-morels": {
    yield: "6 servings",
    totalTime: "PT1H15M",
    ingredients: [
      "1 ounce dried morel mushrooms (dried porcini also work well if morels are hard to find)",
      "2 cups boiling water (for soaking)",
      "1/2 pound fresh porcini or cremini mushrooms (or a mix with fresh maitake or oyster mushrooms)",
      "4 cups chicken stock (homemade or low-sodium; swap in vegetable stock and skip the pancetta for a vegetarian pot)",
      "6 tablespoons (3/4 stick) unsalted butter",
      "2 ounces pancetta, diced",
      "1/2 cup chopped shallots (about 3 shallots)",
      "1 1/2 cups Arborio rice",
      "1/2 cup dry white wine",
      "1/2 teaspoon saffron threads",
      "1 teaspoon kosher salt, plus more to taste",
      "1/2 teaspoon freshly ground black pepper",
      "2/3 cup freshly grated Parmesan cheese, plus extra for the table",
    ],
    steps: [
      "Steep and strain the dried morels. Put the dried morels in a heatproof bowl, pour 2 cups of boiling water over them, and let them sit for 30 minutes until plump. Lift the mushrooms out with a slotted spoon, give them a quick rinse to catch any hidden grit inside the honeycomb caps, and slice any large ones into two or three pieces. Measure the soaking liquid (top up with water if you're short of 2 cups) and pour it slowly through a coffee filter or paper-towel-lined strainer so the sandy silt stays behind.",
      "Prep the fresh mushrooms. Trim off tough stems and wipe the caps clean with a damp paper towel so they don't soak up tap water. Slice them thick so they keep a meaty bite. (If you like crispy browned mushrooms piled on top like the bowl in the photo, set aside a generous handful of slices to sear separately in a hot skillet with a splash of oil and a sprig of fresh thyme right before serving.)",
      "Warm the stock. Combine the 4 cups of stock and the 2 cups of filtered morel liquid in a saucepan and bring them to a gentle simmer over low heat. Keeping the broth hot is what keeps the rice cooking smoothly without stalling.",
      "Saute the base. Melt the butter in a heavy Dutch oven over medium-low heat. Add the diced pancetta and shallots and cook gently for 5 minutes until the shallots turn soft and fragrant. Toss in both the soaked morels and the sliced fresh mushrooms and cook another 5 minutes until they soften and pick up the butter.",
      "Toast the rice and add wine. Stir in the Arborio rice so every grain gets a glossy coat of butter, then pour in the white wine and cook for about 2 minutes until the sharp alcohol smell cooks off.",
      "Ladle, stir, and wait. Add two full ladles of hot mushroom stock along with the saffron threads, salt, and black pepper. Keep the heat low and stir every few minutes until the liquid is mostly absorbed (5 to 10 minutes). Keep adding hot stock two ladles at a time, letting the pot look just slightly dry before the next addition, until the rice is tender with a tiny firm center, about 25 to 30 minutes total. You want the finished pot thick, loose, and creamy, never stiff.",
      "Finish off the heat. Pull the Dutch oven off the burner and fold in the grated Parmesan until it melts into a glossy sauce. Taste for salt, ladle into warm bowls, and pass extra Parmesan at the table.",
    ],
  },
  "shiitake-tofu-and-mustard-greens-soup": {
    yield: "6 servings",
    totalTime: "PT1H45M",
    ingredients: [
      "1 tablespoon oil (the original calls for expeller-pressed canola)",
      "1 onion, chopped",
      "1/2 teaspoon salt",
      "1 piece fresh ginger about 4 inches long, peeled and sliced thin",
      "5 garlic cloves, smashed",
      "4 cups vegetable or chicken broth (homemade or low-sodium)",
      "4 cups water",
      "8 oz fresh shiitake mushrooms, stems removed and saved, caps sliced thin",
      "1/2 oz dried shiitake mushrooms, rinsed",
      "2 tablespoons low-sodium soy sauce",
      "14 oz firm tofu, cut into 1/2-inch cubes",
      "8 oz mustard greens, stems removed, cut into 2-inch pieces",
      "2 tablespoons rice vinegar",
      "3 scallions, sliced thin",
      "Chili oil, if you like heat",
    ],
    steps: [
      "Warm the oil in a large saucepan over medium-high heat. Add the onion and the salt and cook, stirring, for 5 to 7 minutes, until the onion softens and picks up a little color. Add the ginger and garlic and cook about 2 minutes more, until they brown lightly.",
      "Pour in the broth and water, then add the saved shiitake stems, the dried shiitake and the soy sauce. Bring it to a boil, turn the heat to low, cover, and let it simmer for about an hour.",
      "Set a fine-mesh strainer over a large bowl and pour the broth through it. Press on the solids so you get as much liquid as you can, then throw the solids away. Wipe out the pot and pour the strained broth back in.",
      "Add the sliced shiitake caps, the tofu, the mustard greens and the rice vinegar. Cook until the mushrooms and tofu are hot and the greens have wilted. The original recipe gives about 3 minutes here. We'd give the caps at least 5 minutes of simmering (see the note below).",
      "Ladle into bowls and top each one with scallions. Add a drizzle of chili oil if you want it spicy.",
    ],
  },
  "seared-oyster-mushrooms-with-garlic-and-onion": {
    yield: "2 servings",
    totalTime: "PT20M",
    ingredients: [
      "8 oz (225 g) oyster mushrooms",
      "1 tablespoon butter or olive oil",
      "1/2 medium onion, sliced thin",
      "2 cloves garlic, minced",
      "1 tablespoon soy sauce or tamari",
      "A squeeze of lemon, about 1 teaspoon",
      "Black pepper, and a pinch of salt if your soy sauce is mild",
      "1 scallion or a small handful of parsley, chopped",
      "Warm rice or toast, to serve",
    ],
    steps: [
      "Wipe any bits of growing medium off the mushrooms with a dry or barely damp towel. Tear them by hand into strips about as wide as your finger. Torn pieces have ragged edges that crisp up nicely.",
      "Heat a wide skillet over medium-high heat for about 2 minutes. Add the mushrooms with no oil and spread them out. Cook 4 to 5 minutes, stirring now and then, until they have given off their water and the pan looks nearly dry.",
      "Add the butter and the onion. Cook another 4 to 5 minutes, until the mushroom edges are browned and the onion is soft.",
      "Stir in the garlic and cook for 30 seconds. Pull it off the heat early if it starts to brown too fast.",
      "Add the soy sauce and a few twists of pepper. Cook for a minute, until it coats everything.",
      "Take the pan off the heat and add the lemon. Taste, and add salt only if you need it.",
      "Pile onto rice or toast and top with scallion or parsley.",
    ],
  },
};
