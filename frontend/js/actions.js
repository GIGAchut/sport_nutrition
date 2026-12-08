async function loadActions() {
    const response = await fetch('/api/admin/actions')

    if (!response.ok) {
        throw new Error('Не удалось загрузить журнал действий')
    }

    return await response.json()
}

function formatDate(date) {
    const parts = date.split('-')
    return parts[2] + '.' + parts[1] + '.' + parts[0]
}

function createRow(entry) {
    const row = document.createElement('tr')

    row.innerHTML = `
        <td class="col-action-date"></td>
        <td class="col-action-time"></td>
        <td class="col-action"></td>
        <td class="col-actor"></td>
    `

    row.querySelector('.col-action-date').textContent = formatDate(entry.date)
    row.querySelector('.col-action-time').textContent = entry.time
    row.querySelector('.col-action').textContent = entry.action
    row.querySelector('.col-actor').textContent =
        entry.actor === 'admin' ? 'Администратор' : 'Пользователь'

    return row
}

async function renderActions() {
    const body = document.getElementById('actions-body')
    const message = document.getElementById('actions-message')

    try {
        const actions = await loadActions()

        body.innerHTML = ''
        for (const entry of actions) {
            body.appendChild(createRow(entry))
        }

        const isEmpty = actions.length === 0
        document.getElementById('actions-empty').hidden = !isEmpty
        document.getElementById('actions-table').hidden = isEmpty
        message.textContent = ''
    } catch (error) {
        message.textContent = 'Ошибка загрузки журнала действий.'
        console.error(error)
    }
}

document.addEventListener('DOMContentLoaded', renderActions)
