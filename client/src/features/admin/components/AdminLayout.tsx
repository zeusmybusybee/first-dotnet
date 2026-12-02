import { AppShell, Burger, Group, NavLink, Button, Text } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { NavLink as RouterLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/admin/AuthContext'

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/bookings', label: 'Bookings' },
  // { to: '/admin/products', label: 'Products' },
]

export function AdminLayout() {
  const [opened, { toggle }] = useDisclosure()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Text fw={700}>Admin</Text>
          </Group>
          <Group>
            <Text size="sm" c="dimmed">{user?.email}</Text>
            <Button
              variant="default"
              size="xs"
              onClick={async () => { await logout(); navigate('/admin/login') }}
            >
              Log out
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        {links.map((l) => (
          <NavLink key={l.to} component={RouterLink} to={l.to} end={l.end} label={l.label} />
        ))}
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}