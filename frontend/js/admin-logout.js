const button = document.querySelector('.admin-logout')

if (button) {
    button.addEventListener('click', async () => {
        await fetch('/api/admin/logout', { method: 'POST' })
        window.location.href = '/admin/login.html'
    })
}
