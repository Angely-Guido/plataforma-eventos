<?php

use DI\Container;
use Slim\Factory\AppFactory;

require __DIR__ . '/../../vendor/autoload.php';

$dotenv = Dotenv\Dotenv::createImmutable(dirname(__DIR__, 2));
$dotenv->load();

date_default_timezone_set('America/Costa_Rica');

$container = new Container();
AppFactory::setContainer($container);

$app = AppFactory::create();
$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();

require_once "config.php";
require_once "routes.php";
require_once "jwt.php";
require_once "errores.php";
require_once "cors.php";

$app->run();