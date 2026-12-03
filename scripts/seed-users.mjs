const authUrl = process.env.AUTH_URL || "http://localhost:3000";
const password = "Password";

const users = [
  { name: "Technician 2", email: "technician2@mail.com", role: "technician" },
  { name: "Technician 3", email: "technician3@mail.com", role: "technician" },
  { name: "Customer 2", email: "customer2@mail.com", role: "customer" },
  { name: "Customer 3", email: "customer3@mail.com", role: "customer" },
  { name: "Customer 4", email: "customer4@mail.com", role: "customer" },
  { name: "Customer 5", email: "customer5@mail.com", role: "customer" },
];

for (const user of users) {
  const response = await fetch(`${authUrl}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...user, password }),
  });
  const result = await response.json();

  if (response.ok) {
    console.log(`Created ${user.email}`);
    continue;
  }

  console.log(`Skipped ${user.email}: ${result.message || "account may already exist"}`);
}
