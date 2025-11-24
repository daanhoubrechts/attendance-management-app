import { getClients } from "@core/modules/clients/api.clients";
import { Client } from "@core/modules/clients/types.clients";
import ErrorMessage from "@design/Alert/ErrorMessage";
import ListItem from "@design/List/ListItem";
import LoadingIndicator from "@design/Loading/LoadingIndicator";
import DefaultView from "@design/View/DefaultView";
import EmptyView from "@design/View/EmptyView";
import { useEffect, useState } from "react";
import { FlatList } from "react-native";

const ClientsLayout = () => {
  const [clients, setClients] = useState<Client[] | null>();
  const [error, setError] = useState<string | null>(null);

  console.log(clients);

  useEffect(() => {
    getClients()
      .then((clients) => {
        setClients(clients);
      })
      .catch((error) => {
        setError(error);
      });
  }, []);

  if (error) {
    return (
      <DefaultView>
        <ErrorMessage error={error} />
      </DefaultView>
    );
  }

  if (!clients) {
    return (
      <DefaultView>
        <LoadingIndicator />
      </DefaultView>
    );
  }

  if (clients.length === 0) {
    return (
      <EmptyView
        title="No Clients"
        description="You have not added any clients yet."
        icon="briefcase"
      />
    );
  }

  return (
    <DefaultView padding={false}>
      <FlatList
        data={clients}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }: { item: Client }) => (
          <ListItem title={item.name} href={`/clients/${item.id}`} />
        )}
      />
    </DefaultView>
  );
};

export default ClientsLayout;