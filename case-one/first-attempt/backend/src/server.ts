import { app } from "./app";
import { environment } from "./config/environment";

app.listen(environment.port, () => {
  console.log(
    `Server running on http://localhost:${environment.port} [${environment.nodeEnv}]`,
  );
});
