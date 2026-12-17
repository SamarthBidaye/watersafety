import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router";



export default function Register() {

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleChange = async (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("")

        if (formData.password.length < 6) {
            setError("Password must be atleast 6 characters long.")
            return;
        }
        setLoading(true)

        try {
            await axios.post("api", formData);
            navigate("/login")
        } catch (err) {
            const message = err.response?.data?.message || err.message || "Registration Failed";
            setError(message)
        } finally {
            setLoading(false)
        }
    };


    return (
        <div className="flex ">
            <div>
                <h2>
                    Create Account
                </h2>

                {error && (
                    <div>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div>
                        <labe>
                            Full Name
                        </labe>
                        <input
                            type="text"
                            name="name"
                            required
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your name"
                        />
                        <label>
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter yourn email"
                        />
                        <label>
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            required
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter Password"
                        />
                    </div>

                    <button type="submit" disabled={loading}> {loading ? "Creating a account" : "Sign Up"} </button>

                    <p>
                        Already Have an Account?
                        <Link to="/login"> Login </Link>
                    </p>

                </form>
            </div>

        </div>
    )
}