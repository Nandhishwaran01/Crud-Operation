import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [jobs, setJobs] = useState([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(null);

  const [desc, setDesc] = useState("");
  const [reqs, setReqs] = useState("");
  const [contact, setContact] = useState("");

  useEffect(() => {
    if (token) {
      axios.get("http://localhost:5000/jobs").then(res => setJobs(res.data));
    }
  }, [token]);

 const handleSignup = async () => {
  if (!username || !password) {
    alert("Please enter both username and password");
    return; // Stop the function
  }

  try {
    const res = await axios.post("http://localhost:5000/signup", { username, password });
    alert(res.data.message);
    // redirect to dashboard if signup is successful
  } catch (err) {
    alert(err.response?.data?.message || "Signup failed");
  }
};

const handleSignin = async () => {
  try {
    const res = await axios.post("http://localhost:5000/signin", { username, password });
    console.log("Signin success:", res.data);
    setToken(res.data.token); // <-- save token to state
  } catch (err) {
    console.error("Signin error:", err.response?.data || err.message);
    alert(err.response?.data?.message || "Signin failed");
  }
};



const handlePostJob = async () => {
  const newJob = {
    description: desc,
      requirements: reqs,
      posterName: username,
      contactInfo: contact,
      bids: [],
      expiration: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
    };
    const res = await axios.post("http://localhost:5000/jobs", newJob);
    setJobs([res.data, ...jobs]);
  };

  const handleBid = async (jobId) => {
    const amount = prompt("Enter your bid amount:");
    if (!amount) return;
    const res = await axios.post(`http://localhost:5000/jobs/${jobId}/bid`, { bidder: username, amount: Number(amount) });
    setJobs(jobs.map(job => job._id === jobId ? res.data : job));
  };

  if (!token) {
    return (
      <div className="container">
        <h2>Login / Signup</h2>
        <input placeholder="Username" onChange={e => setUsername(e.target.value)} />
        <input placeholder="Password" type="password" onChange={e => setPassword(e.target.value)} />
        <button onClick={handleSignup}>Signup</button>
        <button onClick={handleSignin}>Login</button>
      </div>
    );
  }

  return (
    <div className="container">
      <h2>Post a Job</h2>
      <input placeholder="Description" onChange={e => setDesc(e.target.value)} />
      <input placeholder="Requirements" onChange={e => setReqs(e.target.value)} />
      <input placeholder="Contact Info" onChange={e => setContact(e.target.value)} />
      <button onClick={handlePostJob}>Submit Job</button>

      <h2>Recent Jobs</h2>
      {jobs.map(job => (
        <div key={job._id} className="job-card">
          <p><b>{job.description}</b></p>
          <p>Requirements: {job.requirements}</p>
          <p>Poster: {job.posterName}</p>
          <p>Contact: {job.contactInfo}</p>
          <p>Bids: {job.bids.length} | Lowest Bid: {job.bids.length ? Math.min(...job.bids.map(b => b.amount)) : "No bids"}</p>
          <p>Expires: {new Date(job.expiration).toLocaleString()}</p>
          <button onClick={() => handleBid(job._id)}>Place Bid</button>
        </div>
      ))}
    </div>
  );
}

export default App;
