const form = document.getElementById('login-form')
const username = document.getElementById('admin-username')
const password = document.getElementById('admin-password')
const message = document.getElementById('login-message')
const submitButton = document.getElementById('login-button')

form.addEventListener('submit', async (event) => {
    event.preventDefault()

    submitButton.disabled = true
    message.textContent = ''

    try {
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username.value,
                password: password.value,
            }),
        })

        if (!response.ok) {
            throw new Error('Неверный логин или пароль')
        }

        window.location.href = '/admin/'
    } catch (error) {
        message.textContent = error.message
        password.select()
    } finally {
        submitButton.disabled = false
    }
})
