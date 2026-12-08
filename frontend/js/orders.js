async function loadOrders() {
    const response = await fetch('/api/admin/orders')

    if (!response.ok) {
        throw new Error('Не удалось загрузить заказы')
    }

    return await response.json()
}

function formatDate(text) {
    const parts = text.split(' ')
    const date = parts[0].split('-')

    return date[2] + '.' + date[1] + '.' + date[0] + ' ' + parts[1].slice(0, 8)
}

function createRow(order) {
    const row = document.createElement('tr')

    row.innerHTML = `
        <td class="col-id"></td>
        <td class="col-date"></td>
        <td class="col-name"></td>
        <td class="col-phone"></td>
        <td class="col-address"></td>
        <td class="col-items"></td>
        <td class="col-total"></td>
    `

    row.querySelector('.col-id').textContent = order.id
    row.querySelector('.col-date').textContent = formatDate(order.created_at)
    row.querySelector('.col-name').textContent = order.customer_name
    row.querySelector('.col-phone').textContent = order.phone
    row.querySelector('.col-address').textContent = order.address
    row.querySelector('.col-total').textContent = order.total + ' ₽'

    const itemsCell = row.querySelector('.col-items')
    for (const item of order.items) {
        const line = document.createElement('div')
        line.className = 'order-line'

        const name = document.createElement('span')
        name.textContent = item.product_name

        const quantity = document.createElement('span')
        quantity.className = 'order-line-qty'
        quantity.textContent = '× ' + item.quantity

        line.appendChild(name)
        line.appendChild(quantity)
        itemsCell.appendChild(line)
    }

    return row
}

async function renderOrders() {
    const body = document.getElementById('orders-body')
    const message = document.getElementById('orders-message')

    try {
        const orders = await loadOrders()

        body.innerHTML = ''
        for (const order of orders) {
            body.appendChild(createRow(order))
        }

        const isEmpty = orders.length === 0
        document.getElementById('orders-empty').hidden = !isEmpty
        document.getElementById('orders-table').hidden = isEmpty
        message.textContent = ''
    } catch (error) {
        message.textContent = 'Ошибка загрузки заказов.'
        console.error(error)
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderOrders()
})
