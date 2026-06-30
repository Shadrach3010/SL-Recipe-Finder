import Recipe from "../models/Recipe.js";

const allowedStatuses = ["pending", "approved", "rejected"];
const allowedVotes = ["approve", "reject"];

const cleanList = (items = []) =>
  items
    .map((item) => String(item || "").trim())
    .filter(Boolean);

const normalizeRecipePayload = (body) => ({
  name: String(body.name || "").trim(),
  description: String(body.description || "").trim(),
  category: body.category,
  ingredients: cleanList(body.ingredients),
  steps: cleanList(body.steps),
  cookingTime: String(body.cookingTime || "").trim(),
  difficulty: body.difficulty,
  image: String(body.image || "").trim(),
  contributorName: String(body.contributorName || "Community cook").trim(),
  region: String(body.region || "Sierra Leone").trim(),
});

const ensureRecipePayload = (payload) => {
  const missing = [
    "name",
    "description",
    "category",
    "cookingTime",
    "difficulty",
  ].filter((field) => !payload[field]);

  if (payload.ingredients.length === 0) missing.push("ingredients");
  if (payload.steps.length === 0) missing.push("steps");

  if (missing.length > 0) {
    const error = new Error(`Missing required field(s): ${missing.join(", ")}`);
    error.status = 400;
    throw error;
  }
};

export const getRecipes = async (req, res) => {
  const { status, category, q } = req.query;
  const query = {};

  if (status && allowedStatuses.includes(status)) {
    query.status = status;
  }

  if (category) {
    query.category = category;
  }

  if (q) {
    query.$or = [
      { name: new RegExp(q, "i") },
      { description: new RegExp(q, "i") },
      { ingredients: new RegExp(q, "i") },
      { region: new RegExp(q, "i") },
    ];
  }

  const recipes = await Recipe.find(query).sort({ status: 1, createdAt: -1 });
  res.json(recipes);
};

export const getRecipeById = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }

  res.json(recipe);
};

export const createRecipe = async (req, res) => {
  const payload = normalizeRecipePayload(req.body);
  ensureRecipePayload(payload);

  const savedRecipe = await Recipe.create(payload);
  res.status(201).json(savedRecipe);
};

export const updateRecipe = async (req, res) => {
  const payload = normalizeRecipePayload(req.body);
  ensureRecipePayload(payload);

  const recipe = await Recipe.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }

  res.json(recipe);
};

export const deleteRecipe = async (req, res) => {
  const recipe = await Recipe.findByIdAndDelete(req.params.id);

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }

  res.status(204).send();
};

export const voteRecipe = async (req, res) => {
  const { id } = req.params;
  const { vote, voterId } = req.body;

  if (!allowedVotes.includes(vote)) {
    return res.status(400).json({ message: "Vote must be approve or reject" });
  }

  const voter = String(voterId || req.header("X-Voter-Id") || "").trim();

  if (!voter) {
    return res.status(400).json({ message: "A voter id is required" });
  }

  const recipe = await Recipe.findById(id);

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }

  recipe.votes.approve = recipe.votes.approve.filter((id) => id !== voter);
  recipe.votes.reject = recipe.votes.reject.filter((id) => id !== voter);
  recipe.votes[vote].push(voter);

  const approveCount = recipe.votes.approve.length;
  const rejectCount = recipe.votes.reject.length;
  const totalVotes = approveCount + rejectCount;

  if (totalVotes >= 3) {
    recipe.status = approveCount > rejectCount ? "approved" : "rejected";
  }

  await recipe.save();
  res.json(recipe);
};
