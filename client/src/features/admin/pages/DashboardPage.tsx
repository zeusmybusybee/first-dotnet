import { Title, Text } from '@mantine/core'
import FinanceOverview from '@/features/admin/components/FinanceOverview'

export function DashboardPage() {
  return (
    <>
      <Title order={3}>Dashboard</Title>
      <Text c="dimmed">Welcome back.</Text>
      <FinanceOverview />      
    </>
  )
}