import { useState } from "react";
import "../HomePage/homepage.css";
import RecipeCard from "../RecipeCard/recipecard";

const HomePage = () => {
  const [cuisines] = useState([
    { name: "Cassava Leaves", description: "A popular Sierra Leonean dish made from cassava leaves." },
    { name: "Groundnut Soup", description: "A delicious peanut soup with meat." },
    { name: "Fried Plantains", description: "Fried sweet plantains often served as a side dish." },
    { name: "Palm Butter Soup", description: "A rich and hearty soup made with palm butter." },
  ]);

  return (
    <div className="homepage">
      <header>
        <h1>Welcome to Sierra Leonean Recipe Finder</h1>
        <p>Discover and share authentic Sierra Leonean recipes.</p>
        <a href="#submit" className="cta-button">Submit Your Recipe</a>
      </header>
      <section className="featured-recipes">
        <h2>Featured Recipes</h2>
        <div className="recipe-grid">
          {cuisines.map((cuisine) => (
            <RecipeCard key={cuisine.name} recipe={cuisine} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
