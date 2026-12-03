import { useEffect, useState } from 'react'
import { Table, Title, Button, Group } from '@mantine/core'

type Booking = { id: number; name: string; email: string; bookingDate: string; bookingTime: string }

export function BookingsPage() {
  const [rows, setRows] = useState<Booking[]>([])

  const load = () => fetch('/api/bookings').then((r) => r.ok ? r.json() : []).then(setRows)
  useEffect(() => { load() }, [])

  const remove = async (id: number) => {
    if (!confirm('Delete this booking?')) return
    await fetch(`/api/bookings/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <>
      <Group justify="space-between" mb="md"><Title order={3}>Bookings</Title></Group>
      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th><Table.Th>Email</Table.Th>
            <Table.Th>Date</Table.Th><Table.Th>Time</Table.Th><Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((b) => (
            <Table.Tr key={b.id}>
              <Table.Td>{b.name}</Table.Td>
              <Table.Td>{b.email}</Table.Td>
              <Table.Td>{b.bookingDate}</Table.Td>
              <Table.Td>{b.bookingTime.slice(0, 5)}</Table.Td>
              <Table.Td><Button color="red" size="xs" variant="light" onClick={() => remove(b.id)}>Delete</Button></Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </>
  )
}