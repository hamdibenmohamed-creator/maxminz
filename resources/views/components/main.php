<?php
session_start();?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <form method="post" action="<?php echo $_SERVER['PHP_SELF']?>">
    <h1>Probléme de ? :</h1>
    <input type="radio" name="type" value="min" required/>Minimisation
    <input type="radio" name="type" value="max"/>Maximisation
    <button type="submit" value="valide">Valider</button>
</form>
</body>
</html>
<?php
if($_SERVER['REQUEST_METHOD']=="POST"){
    $_SESSION["type"]=$_POST['type'];
}
?>
