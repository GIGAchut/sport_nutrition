async function loadProducts() {
    const response = await fetch('/api/admin/products')

    if (!response.ok) {
        throw new Error('Не удалось загрузить товары')
    }

    return await response.json()
}

async function setVisibility(productId, isVisible) {
    const response = await fetch('/api/admin/products/' + productId + '/visibility', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_visible: isVisible }),
    })

    if (!response.ok) {
        throw new Error('Не удалось изменить видимость')
    }
}

async function createProduct(formData) {
    const response = await fetch('/api/admin/products', {
        method: 'POST',
        body: formData,
    })

    if (!response.ok) {
        const data = await response.json()
        if (typeof data.detail === 'string') {
            throw new Error(data.detail)
        }
        throw new Error('Проверьте введённые данные')
    }
}

async function deleteProduct(productId) {
    const response = await fetch('/api/admin/products/' + productId, {
        method: 'DELETE',
    })

    if (!response.ok) {
        throw new Error('Не удалось удалить товар')
    }
}

function createAddCard() {
    const card = document.createElement('div')
    card.className = 'product-card add-card'
    card.textContent = '+'
    return card
}

function createCard(product) {
    const isVisible = product.is_visible === 1

    const card = document.createElement('div')
    card.className = 'product-card'

    card.innerHTML = `
        <button class="delete-button" title="Удалить товар">×</button>
        <span class="admin-status"></span>
        <div class="product-image">
            <img>
        </div>
        <h3 class="product-name"></h3>
        <p class="product-description"></p>
        <div class="product-footer">
            <span class="product-price"></span>
            <button class="admin-button"></button>
        </div>
    `

    const image = card.querySelector('img')
    image.src = '/' + product.image
    image.alt = product.name

    card.querySelector('.product-name').textContent = product.name
    card.querySelector('.product-description').textContent = product.description
    card.querySelector('.product-price').textContent = product.price + ' ₽'

    const status = card.querySelector('.admin-status')
    const button = card.querySelector('.admin-button')
    button.dataset.id = product.id

    const deleteButton = card.querySelector('.delete-button')
    deleteButton.dataset.id = product.id
    deleteButton.dataset.name = product.name

    if (isVisible) {
        status.textContent = 'Виден покупателям'
        button.textContent = 'Скрыть'

        button.dataset.show = 'false'
    } else {
        card.classList.add('is-hidden')
        status.textContent = 'Скрыт'
        button.textContent = 'Показать'
        button.dataset.show = 'true'
    }

    return card
}

async function renderProducts() {
    const grid = document.getElementById('admin-products')
    const message = document.getElementById('admin-message')

    try {
        const products = await loadProducts()

        grid.innerHTML = ''
        grid.appendChild(createAddCard())
        for (const product of products) {
            grid.appendChild(createCard(product))
        }
        message.textContent = ''
    } catch (error) {
        message.textContent = 'Ошибка загрузки каталога.'
        console.error(error)
    }
}

function openDialog() {
    document.getElementById('product-form').reset()
    document.getElementById('form-message').textContent = ''
    document.getElementById('product-dialog').showModal()
}

function initButtons() {
    const grid = document.getElementById('admin-products')
    const message = document.getElementById('admin-message')

    grid.addEventListener('click', async (event) => {
        if (event.target.closest('.add-card')) {
            openDialog()
            return
        }

        const deleteButton = event.target.closest('.delete-button')
        if (deleteButton) {
            const name = deleteButton.dataset.name

            if (!confirm('Удалить товар «' + name + '»?')) {
                return
            }

            try {
                await deleteProduct(Number(deleteButton.dataset.id))
                await renderProducts()
            } catch (error) {
                message.textContent = 'Не удалось удалить товар. Попробуйте ещё раз.'
                console.error(error)
            }
            return
        }

        const button = event.target.closest('.admin-button')
        if (!button) {
            return
        }

        const productId = Number(button.dataset.id)
        const show = button.dataset.show === 'true'

        button.disabled = true   

        try {
            await setVisibility(productId, show)
            await renderProducts()
        } catch (error) {
            message.textContent = 'Не удалось изменить товар. Попробуйте ещё раз.'
            console.error(error)
            button.disabled = false
        }
    })
}

function initDialog() {
    const dialog = document.getElementById('product-dialog')
    const form = document.getElementById('product-form')
    const message = document.getElementById('form-message')
    const submitButton = document.getElementById('submit-button')

    document.getElementById('cancel-button').addEventListener('click', () => {
        dialog.close()
    })

    form.addEventListener('submit', async (event) => {
        event.preventDefault()

        const formData = new FormData(form)

        submitButton.disabled = true

        try {
            await createProduct(formData)
            dialog.close()
            await renderProducts()
        } catch (error) {
            message.textContent = error.message
            console.error(error)
        } finally {
            submitButton.disabled = false
        }
    })
}

document.addEventListener('DOMContentLoaded', () => {
    renderProducts()
    initButtons()
    initDialog()
})
