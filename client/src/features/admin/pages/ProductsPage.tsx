import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Center,
  FileInput,
  Group,
  Image,
  Loader,
  Modal,
  NumberInput,
  Paper,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core'
import { DateTimePicker } from '@mantine/dates'
import { useDisclosure } from '@mantine/hooks'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import dayjs from 'dayjs'
import { apiFetch } from '../api'

type Product = {
  id: number
  name: string
  price: number
  stockQuantity: number
  imageUrl?: string | null
  discountPercent?: number | null
  discountStartsAt?: string | null
  discountEndsAt?: string | null
  isDiscountActive: boolean
  salePrice: number
}

const LOW_STOCK = 5
const JSON_HEADERS = { 'Content-Type': 'application/json' }
const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

// the date picker returns "YYYY-MM-DD HH:mm:ss" in local time
const toDate = (v: string | Date) => new Date(typeof v === 'string' ? v.replace(' ', 'T') : v)

function discountState(p: Product): 'active' | 'scheduled' | 'none' {
  if (!p.discountPercent || !p.discountStartsAt || !p.discountEndsAt) return 'none'
  const now = Date.now()
  if (now >= new Date(p.discountEndsAt).getTime()) return 'none'
  return now >= new Date(p.discountStartsAt).getTime() ? 'active' : 'scheduled'
}

function endsText(iso: string) {
  const ms = new Date(iso).getTime() - Date.now()
  if (ms >= 48 * 3_600_000) return `on ${dayjs(iso).format('MMM D, h:mm A')}`
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  return h > 0 ? `in ${h}h ${m}m` : `in ${m}m`
}

function StockBadge({ qty }: { qty: number }) {
  if (qty === 0) return <Badge color="red">Sold out</Badge>
  if (qty <= LOW_STOCK) return <Badge color="orange">Low stock</Badge>
  return <Badge color="green">In stock</Badge>
}

function PriceCell({ p }: { p: Product }) {
  const state = discountState(p)
  if (state === 'none') return <>{money.format(p.price)}</>

  return (
    <Stack gap={2}>
      {state === 'active' ? (
        <Group gap={6} wrap="nowrap">
          <Text fw={600}>{money.format(p.salePrice)}</Text>
          <Text size="xs" c="dimmed" td="line-through">
            {money.format(p.price)}
          </Text>
          <Badge color="red" size="sm">
            -{p.discountPercent}%
          </Badge>
        </Group>
      ) : (
        <Group gap={6} wrap="nowrap">
          <Text>{money.format(p.price)}</Text>
          <Badge color="blue" variant="light" size="sm">
            -{p.discountPercent}% soon
          </Badge>
        </Group>
      )}
      <Text size="xs" c="dimmed">
        {state === 'active'
          ? `Ends ${endsText(p.discountEndsAt!)}`
          : `Starts ${dayjs(p.discountStartsAt!).format('MMM D, h:mm A')}`}
      </Text>
    </Stack>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Paper withBorder p="md" radius="md">
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      <Text fz={28} fw={700}>
        {value}
      </Text>
    </Paper>
  )
}

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Product | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [opened, { open, close }] = useDisclosure(false)

  const form = useForm({
    initialValues: {
      name: '',
      price: 0 as number | string,
      stockQuantity: 0 as number | string,
      discountEnabled: false,
      discountPercent: 20 as number | string,
      discountMode: 'range' as 'range' | 'hours',
      startsAt: null as string | null,
      endsAt: null as string | null,
      hours: 24 as number | string,
    },
    validate: {
      name: (v) => (v.trim().length < 2 ? 'Name is required' : null),
      price: (v) => (Number(v) >= 0 ? null : 'Price must be 0 or more'),
      stockQuantity: (v) =>
        Number.isInteger(Number(v)) && Number(v) >= 0 ? null : 'Use a whole number, 0 or more',
      discountPercent: (v, values) =>
        values.discountEnabled && !(Number(v) >= 10 && Number(v) <= 75) ? 'Choose 10% to 75%' : null,
      hours: (v, values) =>
        values.discountEnabled && values.discountMode === 'hours' && !(Number(v) >= 1)
          ? 'Enter at least 1 hour'
          : null,
      endsAt: (v, values) => {
        if (!values.discountEnabled || values.discountMode !== 'range') return null
        if (!v) return 'Pick when the discount ends'
        const start = values.startsAt ? toDate(values.startsAt) : new Date()
        const end = toDate(v)
        if (end <= start) return 'The end must be after the start'
        if (end <= new Date()) return 'The end must be in the future'
        return null
      },
    },
  })

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/products')
      if (res.ok) setProducts(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // ---------- summary + filter ----------
  const stats = useMemo(
    () => ({
      total: products.length,
      units: products.reduce((sum, p) => sum + p.stockQuantity, 0),
      low: products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= LOW_STOCK).length,
      soldOut: products.filter((p) => p.stockQuantity === 0).length,
    }),
    [products],
  )

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products
  }, [products, search])

  // ---------- modal ----------
  const openCreate = () => {
    setEditing(null)
    setFile(null)
    form.reset()
    open()
  }

  const openEdit = (p: Product) => {
    setEditing(p)
    setFile(null)

    // an expired discount loads switched off, so saving clears it
    const has = discountState(p) !== 'none'
    form.setValues({
      name: p.name,
      price: p.price,
      stockQuantity: p.stockQuantity,
      discountEnabled: has,
      discountPercent: p.discountPercent ?? 20,
      discountMode: 'range',
      startsAt: has && p.discountStartsAt ? dayjs(p.discountStartsAt).format('YYYY-MM-DD HH:mm:ss') : null,
      endsAt: has && p.discountEndsAt ? dayjs(p.discountEndsAt).format('YYYY-MM-DD HH:mm:ss') : null,
      hours: 24,
    })
    form.resetDirty()
    open()
  }

  const save = async (values: typeof form.values) => {
    setSaving(true)
    try {
      const discount = !values.discountEnabled
        ? { discountPercent: null }
        : values.discountMode === 'hours'
          ? { discountPercent: Number(values.discountPercent), discountDurationHours: Number(values.hours) }
          : {
              discountPercent: Number(values.discountPercent),
              discountStartsAt: values.startsAt ? toDate(values.startsAt).toISOString() : null,
              discountEndsAt: toDate(values.endsAt!).toISOString(),
            }

      const res = await apiFetch(editing ? `/api/products/${editing.id}` : '/api/products', {
        method: editing ? 'PUT' : 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({
          name: values.name.trim(),
          price: Number(values.price),
          stockQuantity: Number(values.stockQuantity),
          ...discount,
        }),
      })

      if (!res.ok) {
        const text = await res.text()
        notifications.show({
          title: 'Could not save',
          message: text && !text.startsWith('{') ? text : 'Check the details and try again.',
          color: 'red',
        })
        return
      }

      const id = editing ? editing.id : (await res.json()).id

      if (file) {
        const fd = new FormData()
        fd.append('file', file) // no Content-Type header: the browser adds the boundary
        const img = await apiFetch(`/api/products/${id}/image`, { method: 'POST', body: fd })
        if (!img.ok) {
          notifications.show({
            title: 'Product saved, image failed',
            message: (await img.text()) || 'Use a JPG, PNG or WebP under 2 MB.',
            color: 'orange',
          })
          close()
          await load()
          return
        }
      }

      notifications.show({
        title: editing ? 'Product updated' : 'Product added',
        message: values.name.trim(),
        color: 'green',
      })
      close()
      await load()
    } catch {
      notifications.show({ title: 'Error', message: 'Something went wrong. Please try again.', color: 'red' })
    } finally {
      setSaving(false)
    }
  }

  // ---------- quick stock +/- (uses the PATCH endpoint so discounts are untouched) ----------
  const adjustStock = async (p: Product, delta: number) => {
    const next = Math.max(0, p.stockQuantity + delta)
    if (next === p.stockQuantity) return

    // update the screen right away, roll back if the API says no
    setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, stockQuantity: next } : x)))

    const res = await apiFetch(`/api/products/${p.id}/stock`, {
      method: 'PATCH',
      headers: JSON_HEADERS,
      body: JSON.stringify({ delta: next - p.stockQuantity }),
    })

    if (!res.ok) {
      notifications.show({ title: 'Stock not updated', message: p.name, color: 'red' })
      load()
    }
  }

  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    const res = await apiFetch(`/api/products/${p.id}`, { method: 'DELETE' })
    if (res.ok) {
      notifications.show({ title: 'Product deleted', message: p.name, color: 'green' })
      load()
    } else {
      notifications.show({ title: 'Could not delete', message: p.name, color: 'red' })
    }
  }

  // ---------- render ----------
  if (loading) {
    return (
      <Center mih={300}>
        <Loader />
      </Center>
    )
  }

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={3}>Products</Title>
        <Button onClick={openCreate}>Add product</Button>
      </Group>

      <SimpleGrid cols={{ base: 2, md: 4 }}>
        <Stat label="Products" value={stats.total} />
        <Stat label="Units in stock" value={stats.units} />
        <Stat label="Low stock" value={stats.low} />
        <Stat label="Sold out" value={stats.soldOut} />
      </SimpleGrid>

      <TextInput
        placeholder="Search products"
        value={search}
        onChange={(e) => setSearch(e.currentTarget.value)}
      />

      <Table.ScrollContainer minWidth={820}>
        <Table verticalSpacing="sm" highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th w={72}>Image</Table.Th>
              <Table.Th>Name</Table.Th>
              <Table.Th>Price</Table.Th>
              <Table.Th>Stock</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {visible.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={6}>
                  <Text c="dimmed" ta="center" py="lg">
                    {products.length === 0 ? 'No products yet. Add your first one.' : 'No products match your search.'}
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}

            {visible.map((p) => (
              <Table.Tr key={p.id}>
                <Table.Td>
                  {p.imageUrl ? (
                    <Image src={p.imageUrl} alt={p.name} w={48} h={48} radius="sm" style={{ objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: 48, height: 48, borderRadius: 4, background: 'var(--mantine-color-gray-2)' }} />
                  )}
                </Table.Td>
                <Table.Td fw={500}>{p.name}</Table.Td>
                <Table.Td>
                  <PriceCell p={p} />
                </Table.Td>
                <Table.Td>
                  <Group gap={6} wrap="nowrap">
                    <Button size="compact-sm" variant="default" onClick={() => adjustStock(p, -1)} disabled={p.stockQuantity === 0}>
                      −
                    </Button>
                    <Text w={36} ta="center" fw={600}>
                      {p.stockQuantity}
                    </Text>
                    <Button size="compact-sm" variant="default" onClick={() => adjustStock(p, 1)}>
                      +
                    </Button>
                    <Button size="compact-sm" variant="subtle" onClick={() => adjustStock(p, 10)}>
                      +10
                    </Button>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <StockBadge qty={p.stockQuantity} />
                </Table.Td>
                <Table.Td>
                  <Group gap="xs" justify="flex-end" wrap="nowrap">
                    <Button size="xs" variant="light" onClick={() => openEdit(p)}>
                      Edit
                    </Button>
                    <Button size="xs" variant="light" color="red" onClick={() => remove(p)}>
                      Delete
                    </Button>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      <Modal opened={opened} onClose={close} title={editing ? 'Edit product' : 'Add product'} centered>
        <form onSubmit={form.onSubmit(save)}>
          <Stack>
            <TextInput label="Name" placeholder="Product name" {...form.getInputProps('name')} />
            <NumberInput
              label="Price (PHP)"
              min={0}
              decimalScale={2}
              fixedDecimalScale
              thousandSeparator=","
              {...form.getInputProps('price')}
            />
            <NumberInput
              label="Quantity in stock"
              min={0}
              allowDecimal={false}
              allowNegative={false}
              {...form.getInputProps('stockQuantity')}
            />

            <Switch
              label="Run a discount"
              {...form.getInputProps('discountEnabled', { type: 'checkbox' })}
            />

            {form.values.discountEnabled && (
              <Stack gap="sm">
                <NumberInput
                  label="Discount"
                  description="From 10% to 75%"
                  min={10}
                  max={75}
                  suffix="%"
                  allowDecimal={false}
                  {...form.getInputProps('discountPercent')}
                />

                <SegmentedControl
                  fullWidth
                  data={[
                    { label: 'Date range', value: 'range' },
                    { label: 'Hours from now', value: 'hours' },
                  ]}
                  {...form.getInputProps('discountMode')}
                />

                {form.values.discountMode === 'range' ? (
                  <>
                    <DateTimePicker
                      label="Starts"
                      description="Leave empty to start now"
                      valueFormat="MMM D, YYYY h:mm A"
                      clearable
                      {...form.getInputProps('startsAt')}
                    />
                    <DateTimePicker
                      label="Ends"
                      valueFormat="MMM D, YYYY h:mm A"
                      minDate={new Date()}
                      {...form.getInputProps('endsAt')}
                    />
                  </>
                ) : (
                  <NumberInput
                    label="Duration (hours)"
                    description="The countdown starts when you save"
                    min={1}
                    max={8760}
                    allowDecimal={false}
                    {...form.getInputProps('hours')}
                  />
                )}

                <Text size="sm" c="dimmed">
                  Sale price:{' '}
                  {money.format((Number(form.values.price) * (100 - Number(form.values.discountPercent))) / 100)}
                </Text>
              </Stack>
            )}

            {editing?.imageUrl && !file && (
              <Image src={editing.imageUrl} alt="" h={120} radius="sm" style={{ objectFit: 'contain' }} />
            )}
            <FileInput
              label={editing?.imageUrl ? 'Replace image' : 'Image'}
              placeholder="JPG, PNG or WebP, max 2 MB"
              accept="image/png,image/jpeg,image/webp"
              value={file}
              onChange={setFile}
              clearable
            />

            <Group justify="flex-end">
              <Button variant="default" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editing ? 'Save changes' : 'Add product'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  )
}