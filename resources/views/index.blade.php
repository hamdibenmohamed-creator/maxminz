<?php
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    session(['type' => $_POST['type']]);
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Document</title>
</head>
<body>

    <form method="POST" action="/">
        @csrf

        <h1>Problème de ? :</h1>

        <input type="radio" name="type" value="min" required>
        Minimisation

        <input type="radio" name="type" value="max">
        Maximisation

        <button type="submit">Valider</button>
    </form>

    <?php
    if (isset($_SESSION['type'])) {
        echo $_SESSION['type'];
    }
    ?>

</body>
</html>