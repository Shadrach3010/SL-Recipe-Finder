import { useEffect, useState } from "react";
import "../VoteInterface/voteinterface.css";
import { getRecipes, voteOnRecipe } from "../../api";

const getVoterId = () => {
  const existing = localStorage.getItem("slrf-voter-id");
  if (existing) return existing;

  const next = `voter-${crypto.randomUUID()}`;
  localStorage.setItem("slrf-voter-id", next);
  return next;
};

const VoteInterface = () => {
  const [pendingRecipes, setPendingRecipes] = useState([]);
  const [message, setMessage] = useState("");
  const [voterId] = useState(getVoterId);

  useEffect(() => {
    getRecipes({ status: "pending" })
      .then(setPendingRecipes)
      .catch((error) => setMessage(error.message));
  }, []);

  const handleVote = async (recipeId, vote) => {
    try {
      await voteOnRecipe(recipeId, vote, voterId);
      setPendingRecipes((current) => current.filter((recipe) => recipe._id !== recipeId));
      setMessage("Vote recorded.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="vote-interface">
      <h2>Vote on Pending Recipes</h2>
      {message && <p>{message}</p>}
      {pendingRecipes.length === 0 ? (
        <p>No pending recipes to vote on.</p>
      ) : (
        pendingRecipes.map((recipe) => (
          <div key={recipe._id} className="recipe-vote-card">
            <h3>{recipe.name}</h3>
            <p>{recipe.description}</p>
            <div className="vote-buttons">
              <button type="button" onClick={() => handleVote(recipe._id, "approve")}>Approve</button>
              <button type="button" onClick={() => handleVote(recipe._id, "reject")}>Reject</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default VoteInterface;
