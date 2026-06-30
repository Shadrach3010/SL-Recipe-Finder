import { useEffect, useMemo, useState } from "react";
import "./App.css";
import heroImage from "./assets/sierra-leone-table.png";
import { getRecipes, submitRecipe, voteOnRecipe } from "./api";

const categories = ["All", "Main Dish", "Soup", "Snack", "Dessert", "Side"];
const difficulties = ["Easy", "Medium", "Hard"];

const starterRecipes = [
  {
    _id: "starter-cassava-leaves",
    name: "Cassava Leaves",
    description: "Slow-cooked cassava greens with palm oil, pepper, onions, and tender fish or meat.",
    category: "Main Dish",
    ingredients: ["Cassava leaves", "Palm oil", "Onion", "Scotch bonnet", "Smoked fish", "Seasoning"],
    steps: ["Pound or blend the leaves until fine.", "Simmer with palm oil, onion, pepper, and protein.", "Cook low until rich, glossy, and tender."],
    cookingTime: "75 minutes",
    difficulty: "Medium",
    contributorName: "SL Recipe Finder",
    region: "Across Sierra Leone",
    status: "approved",
    votes: { approve: ["seed-1", "seed-2", "seed-3"], reject: [] },
  },
  {
    _id: "starter-groundnut-soup",
    name: "Groundnut Soup",
    description: "A silky peanut stew served with rice, built around tomato, pepper, and deeply savory stock.",
    category: "Soup",
    ingredients: ["Groundnut paste", "Tomato", "Onion", "Hot pepper", "Chicken or fish", "Stock"],
    steps: ["Whisk groundnut paste into warm stock.", "Add tomato, onion, pepper, and protein.", "Simmer until the oil rises and the soup thickens."],
    cookingTime: "60 minutes",
    difficulty: "Easy",
    contributorName: "SL Recipe Finder",
    region: "Northern and Western Area homes",
    status: "approved",
    votes: { approve: ["seed-1", "seed-2"], reject: [] },
  },
  {
    _id: "starter-jollof-rice",
    name: "Party Jollof Rice",
    description: "Tomato rice with warm spice, vegetables, and the smoky bottom-pot flavor people wait for.",
    category: "Main Dish",
    ingredients: ["Long grain rice", "Tomato paste", "Fresh tomato", "Onion", "Thyme", "Bay leaf", "Stock"],
    steps: ["Fry tomato paste with onion and spices.", "Add washed rice and stock.", "Steam gently until the grains are separate and fragrant."],
    cookingTime: "50 minutes",
    difficulty: "Medium",
    contributorName: "SL Recipe Finder",
    region: "Freetown gatherings",
    status: "approved",
    votes: { approve: ["seed-1"], reject: [] },
  },
  {
    _id: "starter-plantain",
    name: "Fried Sweet Plantain",
    description: "Golden ripe plantain slices with crisp edges, soft centers, and a pinch of salt.",
    category: "Side",
    ingredients: ["Ripe plantains", "Neutral oil", "Salt"],
    steps: ["Slice plantains on the diagonal.", "Fry in shallow oil until deeply golden.", "Drain and season while hot."],
    cookingTime: "20 minutes",
    difficulty: "Easy",
    contributorName: "SL Recipe Finder",
    region: "Everyday tables",
    status: "approved",
    votes: { approve: ["seed-1", "seed-2", "seed-3", "seed-4"], reject: [] },
  },
];

const emptyRecipe = {
  name: "",
  description: "",
  category: "Main Dish",
  ingredients: "",
  steps: "",
  cookingTime: "",
  difficulty: "Easy",
  contributorName: "",
  region: "",
  image: "",
};

const getStoredVoterId = () => {
  const existing = localStorage.getItem("slrf-voter-id");
  if (existing) return existing;

  const next = `voter-${crypto.randomUUID()}`;
  localStorage.setItem("slrf-voter-id", next);
  return next;
};

const getVoteCount = (recipe, type) => recipe.votes?.[type]?.length || 0;

function App() {
  const [recipes, setRecipes] = useState(starterRecipes);
  const [selectedId, setSelectedId] = useState(starterRecipes[0]._id);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("approved");
  const [form, setForm] = useState(emptyRecipe);
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);
  const [voterId] = useState(getStoredVoterId);

  useEffect(() => {
    let isMounted = true;

    const loadRecipes = async () => {
      setIsLoading(true);
      try {
        const data = await getRecipes(status === "all" ? {} : { status });
        if (!isMounted) return;
        const nextRecipes = data.length > 0 ? data : starterRecipes;
        setRecipes(nextRecipes);
        setSelectedId((current) => nextRecipes.some((recipe) => recipe._id === current) ? current : nextRecipes[0]?._id);
        setApiOnline(true);
        setNotice("");
      } catch {
        if (!isMounted) return;
        setRecipes(starterRecipes);
        setSelectedId((current) => current || starterRecipes[0]._id);
        setApiOnline(false);
        setNotice("Showing starter recipes until the API and MongoDB are configured.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadRecipes();

    return () => {
      isMounted = false;
    };
  }, [status]);

  const filteredRecipes = useMemo(() => {
    const term = query.trim().toLowerCase();

    return recipes.filter((recipe) => {
      const matchesCategory = category === "All" || recipe.category === category;
      const matchesQuery = !term || [
        recipe.name,
        recipe.description,
        recipe.region,
        ...(recipe.ingredients || []),
      ].some((value) => String(value).toLowerCase().includes(term));

      return matchesCategory && matchesQuery;
    });
  }, [recipes, category, query]);

  const selectedRecipe = filteredRecipes.find((recipe) => recipe._id === selectedId) || filteredRecipes[0] || recipes[0];

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      ...form,
      ingredients: form.ingredients.split("\n").map((item) => item.trim()).filter(Boolean),
      steps: form.steps.split("\n").map((item) => item.trim()).filter(Boolean),
      contributorName: form.contributorName || "Community cook",
      region: form.region || "Sierra Leone",
    };

    try {
      const savedRecipe = await submitRecipe(payload);
      setRecipes((current) => [savedRecipe, ...current]);
      setSelectedId(savedRecipe._id);
      setForm(emptyRecipe);
      setNotice("Recipe submitted for community review.");
      setApiOnline(true);
    } catch (error) {
      setNotice(error.message);
    }
  };

  const handleVote = async (recipeId, vote) => {
    if (recipeId.startsWith("starter-")) {
      setNotice("Voting is available after the recipe is saved in the API.");
      return;
    }

    try {
      const updatedRecipe = await voteOnRecipe(recipeId, vote, voterId);
      setRecipes((current) => current.map((recipe) => recipe._id === updatedRecipe._id ? updatedRecipe : recipe));
      setNotice(vote === "approve" ? "Vote recorded as approved." : "Vote recorded as rejected.");
    } catch (error) {
      setNotice(error.message);
    }
  };

  return (
    <main className="app-shell">
      <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(16, 24, 20, 0.86), rgba(16, 24, 20, 0.38)), url(${heroImage})` }}>
        <div className="hero-content">
          <p className="eyebrow">Community kitchen</p>
          <h1>SL Recipe Finder</h1>
          <p className="hero-copy">Find Sierra Leonean dishes by ingredient, region, category, and cooking pace.</p>
          <div className="hero-actions">
            <a href="#recipes" className="button primary">Browse recipes</a>
            <a href="#submit" className="button secondary">Submit recipe</a>
          </div>
        </div>
      </section>

      <section className="toolbar" aria-label="Recipe filters">
        <label>
          Search
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="cassava, pepper, Freetown" />
        </label>
        <label>
          Category
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Workflow
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="approved">Approved</option>
            <option value="pending">Pending review</option>
            <option value="all">All recipes</option>
          </select>
        </label>
        <div className="api-state" data-online={apiOnline}>{apiOnline ? "API connected" : "Local preview"}</div>
      </section>

      {notice && <p className="notice">{notice}</p>}

      <section className="workspace" id="recipes">
        <div className="recipe-list" aria-label="Recipes">
          <div className="section-heading">
            <p>{isLoading ? "Loading" : `${filteredRecipes.length} recipes`}</p>
            <h2>Recipe board</h2>
          </div>
          {filteredRecipes.map((recipe) => (
            <button className="recipe-row" data-active={recipe._id === selectedRecipe?._id} key={recipe._id} onClick={() => setSelectedId(recipe._id)}>
              <span>
                <strong>{recipe.name}</strong>
                <small>{recipe.category} / {recipe.cookingTime}</small>
              </span>
              <span className="score">+{getVoteCount(recipe, "approve")}</span>
            </button>
          ))}
        </div>

        {selectedRecipe && (
          <article className="recipe-detail">
            <div className="detail-topline">
              <span>{selectedRecipe.status}</span>
              <span>{selectedRecipe.difficulty}</span>
              <span>{selectedRecipe.region}</span>
            </div>
            <h2>{selectedRecipe.name}</h2>
            <p className="description">{selectedRecipe.description}</p>
            <div className="meta-grid">
              <div><span>Cook time</span><strong>{selectedRecipe.cookingTime}</strong></div>
              <div><span>Contributor</span><strong>{selectedRecipe.contributorName}</strong></div>
              <div><span>Approval</span><strong>{getVoteCount(selectedRecipe, "approve")} yes / {getVoteCount(selectedRecipe, "reject")} no</strong></div>
            </div>
            <div className="detail-columns">
              <section>
                <h3>Ingredients</h3>
                <ul>{selectedRecipe.ingredients?.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
              <section>
                <h3>Method</h3>
                <ol>{selectedRecipe.steps?.map((step) => <li key={step}>{step}</li>)}</ol>
              </section>
            </div>
            <div className="vote-panel">
              <button onClick={() => handleVote(selectedRecipe._id, "approve")}>Approve</button>
              <button onClick={() => handleVote(selectedRecipe._id, "reject")}>Reject</button>
            </div>
          </article>
        )}
      </section>

      <section className="submission" id="submit">
        <div className="section-heading">
          <p>Community queue</p>
          <h2>Submit a recipe</h2>
        </div>
        <form onSubmit={handleSubmit}>
          <label>Name<input required value={form.name} onChange={(event) => updateForm("name", event.target.value)} /></label>
          <label>Description<textarea required value={form.description} onChange={(event) => updateForm("description", event.target.value)} /></label>
          <label>Category<select value={form.category} onChange={(event) => updateForm("category", event.target.value)}>{categories.filter((item) => item !== "All").map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Difficulty<select value={form.difficulty} onChange={(event) => updateForm("difficulty", event.target.value)}>{difficulties.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Cooking time<input required value={form.cookingTime} onChange={(event) => updateForm("cookingTime", event.target.value)} placeholder="45 minutes" /></label>
          <label>Region<input value={form.region} onChange={(event) => updateForm("region", event.target.value)} placeholder="Bo, Kenema, Freetown" /></label>
          <label>Contributor<input value={form.contributorName} onChange={(event) => updateForm("contributorName", event.target.value)} /></label>
          <label>Image URL<input value={form.image} onChange={(event) => updateForm("image", event.target.value)} /></label>
          <label className="wide">Ingredients<textarea required value={form.ingredients} onChange={(event) => updateForm("ingredients", event.target.value)} placeholder="One ingredient per line" /></label>
          <label className="wide">Steps<textarea required value={form.steps} onChange={(event) => updateForm("steps", event.target.value)} placeholder="One step per line" /></label>
          <button className="submit-button" type="submit">Send to review</button>
        </form>
      </section>
    </main>
  );
}

export default App;

