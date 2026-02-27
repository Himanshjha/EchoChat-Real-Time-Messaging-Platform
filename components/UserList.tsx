import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";

const { user } = useUser();
const [search, setSearch] = useState("");

const convexUser = useQuery(
  api.users.getUserByClerkId,
  user ? { clerkId: user.id } : "skip"
);

const users = useQuery(
  api.users.searchUsers,
  convexUser
    ? {
        search,
        currentUserId: convexUser._id,
      }
    : "skip"
);