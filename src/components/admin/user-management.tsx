"use client"

import { useState, useMemo } from "react"
import {
  Search,
  MoreHorizontal,
  Shield,
  Trash2,
  Ban,
  ChevronLeft,
  ChevronRight,
  UserCog,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: "admin" | "recruiter" | "user"
  resumes: number
  joined: string
  status: "active" | "banned"
}

const MOCK_USERS: User[] = [
  { id: "1", name: "Admin User", email: "admin@resumeai.com", role: "admin", resumes: 45, joined: "2023-01-15", status: "active" },
  { id: "2", name: "Sarah Recruiter", email: "sarah@techcorp.com", role: "recruiter", resumes: 12, joined: "2023-03-22", status: "active" },
  { id: "3", name: "John Candidate", email: "john@gmail.com", role: "user", resumes: 5, joined: "2023-06-10", status: "active" },
  { id: "4", name: "Mike Johnson", email: "mike@startup.io", role: "user", resumes: 8, joined: "2023-08-05", status: "active" },
  { id: "5", name: "Emily Chen", email: "emily@data.com", role: "recruiter", resumes: 3, joined: "2023-09-18", status: "active" },
  { id: "6", name: "David Park", email: "david@corp.com", role: "user", resumes: 2, joined: "2024-01-02", status: "banned" },
  { id: "7", name: "Lisa Wang", email: "lisa@design.co", role: "user", resumes: 15, joined: "2023-11-30", status: "active" },
  { id: "8", name: "Alex Rivera", email: "alex@ml.ai", role: "user", resumes: 7, joined: "2023-07-25", status: "active" },
  { id: "9", name: "Rachel Green", email: "rachel@hr.com", role: "recruiter", resumes: 20, joined: "2023-02-14", status: "active" },
  { id: "10", name: "Tom Builder", email: "tom@dev.io", role: "user", resumes: 4, joined: "2024-02-10", status: "active" },
]

const ITEMS_PER_PAGE = 6

const roleColors: Record<string, string> = {
  admin: "destructive",
  recruiter: "info",
  user: "secondary",
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>(MOCK_USERS)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [editDialog, setEditDialog] = useState<{
    open: boolean
    user: User | null
  }>({ open: false, user: null })

  const filteredUsers = useMemo(() => {
    let result = [...users]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      )
    }
    if (roleFilter !== "all") {
      result = result.filter((u) => u.role === roleFilter)
    }
    return result
  }, [users, search, roleFilter])

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE)
  const paginatedUsers = filteredUsers.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  )

  const updateRole = (userId: string, newRole: User["role"]) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    )
    setEditDialog({ open: false, user: null })
  }

  const toggleBan = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === "active" ? "banned" : "active" }
          : u
      )
    )
  }

  const deleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId))
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <UserCog className="h-5 w-5 text-violet-500" />
            User Management
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="h-8 w-48 pl-9 text-sm lg:w-64"
              />
            </div>
            <Select
              value={roleFilter}
              onValueChange={(v) => {
                setRoleFilter(v)
                setPage(1)
              }}
            >
              <SelectTrigger className="h-8 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="recruiter">Recruiter</SelectItem>
                <SelectItem value="user">User</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                  User
                </th>
                <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">
                  Role
                </th>
                <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground sm:table-cell">
                  Resumes
                </th>
                <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">
                  Joined
                </th>
                <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">
                  Status
                </th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map((user) => (
                <tr
                  key={user.id}
                  className="border-b transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-bold text-white">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <Badge
                      variant={roleColors[user.role] as "default"}
                      className="capitalize"
                    >
                      {user.role}
                    </Badge>
                  </td>
                  <td className="hidden px-4 py-3 font-medium sm:table-cell">
                    {user.resumes}
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                    {new Date(user.joined).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <Badge
                      variant={
                        user.status === "active" ? "success" : "destructive"
                      }
                    >
                      {user.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() =>
                            setEditDialog({ open: true, user })
                          }
                        >
                          <Shield className="mr-2 h-4 w-4" />
                          Change Role
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => toggleBan(user.id)}
                          className={
                            user.status === "active"
                              ? "text-amber-600"
                              : "text-emerald-600"
                          }
                        >
                          <Ban className="mr-2 h-4 w-4" />
                          {user.status === "active" ? "Ban User" : "Unban User"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-600 focus:bg-red-50 focus:text-red-700"
                          onClick={() => deleteUser(user.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Showing {(page - 1) * ITEMS_PER_PAGE + 1} to{" "}
              {Math.min(page * ITEMS_PER_PAGE, filteredUsers.length)} of{" "}
              {filteredUsers.length} users
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  variant={p === page ? "default" : "outline"}
                  size="icon"
                  className="h-7 w-7 text-xs"
                  onClick={() => setPage(p)}
                >
                  {p}
                </Button>
              ))}
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      <Dialog
        open={editDialog.open}
        onOpenChange={(open) => setEditDialog({ open, user: editDialog.user })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Update the role for {editDialog.user?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {(["admin", "recruiter", "user"] as const).map((role) => (
              <Button
                key={role}
                variant={
                  editDialog.user?.role === role ? "default" : "outline"
                }
                className="w-full justify-start capitalize"
                onClick={() => {
                  if (editDialog.user) updateRole(editDialog.user.id, role)
                }}
              >
                <Shield className="mr-2 h-4 w-4" />
                {role}
              </Button>
            ))}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialog({ open: false, user: null })}
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
