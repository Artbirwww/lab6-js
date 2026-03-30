document.getElementById('registerForm').addEventListener('submit', async function (event) {
    event.preventDefault();

    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
        const messageDiv = document.getElementById('message');
        messageDiv.className = 'message error';
        messageDiv.textContent = 'Пароли не совпадают';
        return;
    }

    const userData = {
        name: document.getElementById('name').value.trim(),
        second_name: document.getElementById('second_name').value.trim(),
        patronymic: document.getElementById('patronymic').value.trim(),
        email: document.getElementById('email').value.trim(),
        password: password,
        birthday: document.getElementById('birthday').value || null
    };

    const messageDiv = document.getElementById('message');

    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Ошибка при регистрации');
        }

        messageDiv.className = 'message success';
        messageDiv.textContent = data.message + ' Теперь вы - часть даркнета.';

        document.getElementById('registerForm').reset();

    } catch (error) {
        messageDiv.className = 'message error';
        messageDiv.textContent = 'Ошибка: ' + error.message;
    }
});
